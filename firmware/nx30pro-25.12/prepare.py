import shutil
import sys
from pathlib import Path


FACTORY_ADDRESS = "192.168.124.1"
FACTORY_HOSTNAME = "NX 30 Pro"
FACTORY_ROOT_HASH = (
    "$6$MVFt1J7WA0RKNQ5l$G2K5WjuK6krhZzNNIOrIG/EYtpG2udWp7RQBH3jYJJFu4fGKU0Z1kmiddh5.narZ7OVTXtB4cFfSjHnHY7wb01"
)


def update(path, replacements):
    content = path.read_text(encoding="utf-8")
    for old, new in replacements.items():
        if old not in content:
            raise ValueError(f"{path}: upstream text changed: {old!r}")
        content = content.replace(old, new)
    path.write_text(content, encoding="utf-8", newline="\n")


def prepare_factory_defaults(buildroot):
    base_files = buildroot / "package/base-files/files"
    update(base_files / "bin/config_generate", {
        'ipad=${ipaddr:-"192.168.1.1"}': f'ipad=${{ipaddr:-"{FACTORY_ADDRESS}"}}',
        "hostname='ImmortalWrt'": f"hostname='{FACTORY_HOSTNAME}'",
    })
    update(base_files / "etc/shadow", {"root:::0:99999:7:::": f"root:{FACTORY_ROOT_HASH}::0:99999:7:::"})

    # The system display name contains spaces. Keep a DNS-safe local alias.
    dnsmasq_init = buildroot / "package/network/services/dnsmasq/files/dnsmasq.init"
    hostname_lookup = 'routername="$( uci_get system @system[0] hostname $routerstub )"'
    update(dnsmasq_init, {hostname_lookup: hostname_lookup + '\n\t\troutername="${routername// /-}"'})
    luci = buildroot / "feeds/luci/modules"
    update(luci / "luci-base/root/etc/config/luci", {
        "option mediaurlbase /luci-static/bootstrap": "option mediaurlbase /luci-static/maofan",
    })
    system_view = luci / "luci-mod-system/htdocs/luci-static/resources/view/system/system.js"
    update(system_view, {"o.datatype = 'hostname';": f'''o.datatype = "or(hostname,'{FACTORY_HOSTNAME}')";'''})


def prepare_theme(source, packages, project):
    for name in ("luci-theme-maofan", "luci-app-maofan", "maofan-data"):
        shutil.copytree(source / "packages" / name, packages / name)

    # Keep the dashboard, dialog behavior and conntrack API shared across LuCI versions.
    dashboard = Path("luci-app-maofan/htdocs/luci-static/resources/maofan")
    shared = [dashboard / asset for asset in ("core.js", "dashboard.js", "dashboard.css", "overlays.js")]
    shared.extend(Path("maofan-data/root/usr/share/maofan") / asset for asset in ("connections.uc", "collector.uc"))
    for asset in shared:
        shutil.copyfile(project / "package" / asset, packages / asset)

    theme = packages / "luci-theme-maofan"
    assets = theme / "htdocs/luci-static/maofan"
    icon = project / "package/luci-theme-maofan/htdocs/luci-static/maofan/nx-golden-dragon.png"
    shutil.copyfile(icon, assets / icon.name)
    (assets / "cat-logo.svg").unlink()
    templates = theme / "ucode/template/themes/maofan"
    for layout in ("header.ut", "sysauth.ut"):
        update(templates / layout, {
            "(version.distname ?? 'OpenWrt')": "'NX'",
            'cat-logo.svg" type="image/svg+xml"': f'{icon.name}" type="image/png"',
            'cat-logo.svg"': f'{icon.name}"',
            "猫点饭主题": "NX 主题",
        })
    update(templates / "sysauth.ut", {"Powered by LuCI · 猫点饭": "Powered by LuCI · NX"})
    update(templates / "footer.ut", {
        "https://github.com/huladabang/luci-theme-maofan/releases": "https://github.com/SUYUEM/nx30pro-openwrt/releases",
        "查看 MaoFan 主题 GitHub 发布页": "查看 NX 主题 GitHub 发布页",
        "MaoFan 猫点饭主题": "NX 主题",
    })
    update(theme / "Makefile", {"TITLE:=Maofan theme": "TITLE:=NX theme", "luci.themes.Maofan": "luci.themes.NX"})
    update(theme / "root/etc/uci-defaults/30-luci-theme-maofan", {"luci.themes.Maofan": "luci.themes.NX"})
    update(packages / "luci-app-maofan/Makefile", {"TITLE:=Maofan app": "TITLE:=NX dashboard", "PKG_RELEASE:=1": "PKG_RELEASE:=2"})
    update(packages / "luci-app-maofan/root/usr/share/rpcd/acl.d/luci-app-maofan.json", {"Read Maofan dashboard": "Read NX dashboard"})
    update(packages / "maofan-data/Makefile", {"TITLE:=MaoFan OpenWrt": "TITLE:=NX OpenWrt", "PKG_RELEASE:=1": "PKG_RELEASE:=2"})


def prepare_honk(feed, packages, overlay):
    honk = packages / "honk"
    shutil.copytree(feed / "honk/files", honk / "files")
    shutil.copyfile(overlay / "Makefile", honk / "Makefile")
    for name in ("luci-app-honk", "luci-lib-daeuniverse"):
        shutil.copytree(feed / name, packages / name)

    config = honk / "files/config.dae"
    defaults = config.read_text(encoding="utf-8")
    start = defaults.index("global {")
    comment = "# Add proxy nodes and rules in LuCI before enabling Honk.\n\n"
    defaults = comment + defaults[start:]
    replacements = {
        "    wan_interface: auto\n": "",
        "        ui: 'embedded'\n"
        "        # ui: 'embedded-lite'   # doona lite, honk v0.1.0-beta.4 and later\n":
            "        ui: 'embedded-lite'\n"
            "        # ui: 'embedded'        # full doona UI is also built in\n",
        "    # dnsmasq is the local DNS upstream. Its own queries leave through the WAN\n"
        "    # hook; without this rule honk would intercept them and send them back to\n"
        "    # dnsmasq, a loop that times out every lookup.":
            "    # Keep dnsmasq lookups direct if the firewall itself is later proxied.",
    }
    for old, new in replacements.items():
        if old not in defaults:
            raise ValueError(f"{config}: upstream text changed: {old!r}")
        defaults = defaults.replace(old, new)
    config.write_text(defaults, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    buildroot, theme_source, honk_feed = map(Path, sys.argv[1:])
    overlay = Path(__file__).resolve().parent
    project = overlay.parent.parent
    packages = buildroot / "package/nx30pro"
    packages.mkdir()
    prepare_factory_defaults(buildroot)
    prepare_theme(theme_source, packages, project)
    prepare_honk(honk_feed, packages, overlay / "honk")
