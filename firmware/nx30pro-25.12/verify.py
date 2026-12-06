import hashlib
import json
import shutil
import sys
import tarfile
from pathlib import Path


DEVICE = "h3c_magic-nx30-pro-mtkuboot"
MAX_UBI_IMAGE_BYTES = 52 * 1024 * 1024
REQUIRED_KERNEL = (
    "BPF", "BPF_SYSCALL", "BPF_JIT", "CGROUPS", "CGROUP_BPF", "MEMCG",
    "NET_SCHED", "NET_CLS_ACT", "NET_XGRESS", "NET_NS", "DEBUG_INFO_BTF",
)


def exactly_one(paths, label):
    matches = sorted(paths)
    if len(matches) != 1:
        raise ValueError(f"Expected one {label}, found: {matches}")
    return matches[0]


def require(available, needed, label):
    missing = sorted(set(needed) - available)
    if missing:
        raise ValueError(f"Missing {label}: {', '.join(missing)}")


def verify(buildroot, config, output):
    requested = config.read_text().splitlines()
    selected = set((buildroot / ".config").read_text().splitlines())
    require(selected, (line for line in requested if line.startswith("CONFIG_") and line.endswith(("=y", "=m"))),
            "build settings")
    kernel = exactly_one(buildroot.glob("build_dir/target-*/linux-mediatek_filogic/linux-6.12*/.config"),
                         "Filogic Linux 6.12 configuration")
    require(set(kernel.read_text().splitlines()), (f"CONFIG_{option}=y" for option in REQUIRED_KERNEL),
            "Honk kernel features")

    target = buildroot / "bin/targets/mediatek/filogic"
    index = json.loads((target / "profiles.json").read_text())
    profile = index["profiles"][DEVICE]
    manifest = exactly_one(target.glob(f"*{DEVICE}.manifest"), "firmware manifest")
    installed = {line.split(" - ", 1)[0] for line in manifest.read_text().splitlines()}
    require(installed, (line.removeprefix("CONFIG_PACKAGE_").removesuffix("=y")
                        for line in requested if line.startswith("CONFIG_PACKAGE_") and line.endswith("=y")),
            "firmware packages")

    # Profiles contain image names already resolved by the build system.
    factory = target / exactly_one((image["name"] for image in profile["images"]
                                    if image["name"].endswith("-squashfs-factory.bin")), "UBI factory image")
    upgrade = target / exactly_one((image["name"] for image in profile["images"]
                                    if image["name"].endswith("-squashfs-sysupgrade.bin")), "sysupgrade image")
    if factory.stat().st_size > MAX_UBI_IMAGE_BYTES:
        raise ValueError(f"UBI image is {factory.stat().st_size} bytes, budget is {MAX_UBI_IMAGE_BYTES}")
    with factory.open("rb") as image:
        if image.read(4) != b"UBI#":
            raise ValueError("Factory image is not UBI")
    with tarfile.open(upgrade) as image:
        root = image.getmember(f"sysupgrade-{DEVICE}/root")
        kernel_payload = image.getmember(f"sysupgrade-{DEVICE}/kernel")
        if not root.size or not kernel_payload.size or root.size + kernel_payload.size > MAX_UBI_IMAGE_BYTES:
            raise ValueError("Invalid or oversized sysupgrade payload")

    output.mkdir(parents=True, exist_ok=True)
    for file in (factory, upgrade, manifest, target / "profiles.json", target / "config.buildinfo",
                 target / "feeds.buildinfo", target / "version.buildinfo"):
        shutil.copy2(file, output)
    shutil.copy2(kernel, output / "kernel.config")
    with (output / "sha256sums").open("w", encoding="ascii", newline="\n") as sums:
        for file in (factory, upgrade):
            with file.open("rb") as image:
                sums.write(f"{hashlib.file_digest(image, 'sha256').hexdigest()}  {file.name}\n")
    print(f"Validated UBI factory image: {factory.stat().st_size / 1024**2:.2f} MiB")
    print(f"Sysupgrade kernel and rootfs: {(root.size + kernel_payload.size) / 1024**2:.2f} MiB")


if __name__ == "__main__":
    verify(*map(Path, sys.argv[1:]))
