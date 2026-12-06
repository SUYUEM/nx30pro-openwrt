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


def read_config(path):
    options = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("CONFIG_") and "=" in line:
            name, value = line.split("=", 1)
            options[name] = value
        elif line.startswith("# CONFIG_") and line.endswith(" is not set"):
            options[line.removeprefix("# ").removesuffix(" is not set")] = "n"
    return options


def verify_config(config, effective_config):
    requested = read_config(config)
    effective = read_config(effective_config)
    mismatches = []
    for name, expected in requested.items():
        actual = effective.get(name, "n")
        if actual != expected:
            mismatches.append(f"{name}={expected} requested, got {actual}")
    if mismatches:
        raise ValueError("Build configuration mismatch:\n" + "\n".join(mismatches))
    return requested


def verify(buildroot, config, output):
    requested = verify_config(config, buildroot / ".config")
    kernel = exactly_one(buildroot.glob("build_dir/target-*/linux-mediatek_filogic/linux-6.12*/.config"),
                         "Filogic Linux 6.12 configuration")
    require(set(kernel.read_text().splitlines()), (f"CONFIG_{option}=y" for option in REQUIRED_KERNEL),
            "Honk kernel features")

    target = buildroot / "bin/targets/mediatek/filogic"
    index = json.loads((target / "profiles.json").read_text())
    profile = index["profiles"][DEVICE]
    manifests = list(target.glob(f"*{DEVICE}.manifest")) or list(target.glob("*.manifest"))
    manifest = exactly_one(manifests, "firmware manifest")
    installed = {line.split(" - ", 1)[0] for line in manifest.read_text().splitlines()}
    require(installed, (name.removeprefix("CONFIG_PACKAGE_") for name, value in requested.items()
                        if name.startswith("CONFIG_PACKAGE_") and value == "y"),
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
    if sys.argv[1:2] == ["--check-config"]:
        try:
            verify_config(*map(Path, sys.argv[2:]))
        except ValueError as error:
            sys.exit(str(error))
        print("Validated requested enabled and disabled build settings")
    else:
        verify(*map(Path, sys.argv[1:]))
