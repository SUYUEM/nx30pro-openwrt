# H3C Magic NX30 Pro · NX ImmortalWrt 固件

为新华三 **H3C Magic NX30 Pro**（MediaTek MT7981B / Filogic 820）构建的 ImmortalWrt 固件。**25.12 版基于 Linux 6.12**，适配 `hanwckf/bl-mt798x` 默认的 **MTK U-Boot / NMBM / 64 MiB UBI** 布局，集成原厂 MTWiFi、MTK 硬件加速、NX 金龙主题、Honk 和 VPN 远程管理。 [25.12 上游源码](https://github.com/chasey-dev/immortalwrt-mt798x-rebase/tree/25.12) · [U-Boot 项目](https://github.com/hanwckf/bl-mt798x)

## 25.12 固件功能

| 功能 | 内容 |
| --- | --- |
| 原厂无线与硬件加速 | MTWiFi、MTK HNAT、TurboACC、MTK 硬件 QoS，支持在 LuCI 中配置无线和加速 |
| 网络管理 | MWAN3 多 WAN 策略路由、nlbwmon 流量统计、dnsmasq-full DNS / DHCP、firewall4 防火墙 |
| NX 主题与仪表盘 | 金龙小图标、深浅色模式、WAN 速率、设备流量、实时连接明细、静态 DHCP 租约和 NAT 检测 |
| 代理与远程管理 | Honk（`stockalloc` 小内存版，内置 doona-lite / doona 与 Clash API）、WireGuard、ZeroTier、Tinyproxy |
| 小内存与系统工具 | `zram-swap` 内存压缩、RAM 释放（`luci-app-ramfree`）、APK 软件包管理、Web 终端（`ttyd`） |

25.12 新安装和恢复出厂后默认使用 NX 主题。在 LuCI 的 **系统 → 系统 → 语言和界面 → 主题**，可随时选择 **NX** 或 **Bootstrap**，然后保存并应用。进入 **主页 → 连接数 → 查看明细**，可按终端、TCP／UDP 或连接状态筛选，也可搜索设备名、IP 或端口。启用硬件卸载后，conntrack 可能只记录部分连接。 [MaoFan 上游](https://github.com/SUYUEM/luci-theme-maofan/tree/83856ed270a5747fe1d4b08844e6bdce694c590f)

采集和壁纸设置保存在 `/etc/config/maofan`，修改后可运行 `/etc/init.d/maofan-collector restart`。登录页按本地壁纸、缓存的 Bing 每日壁纸、内置渐变的顺序选择背景。本地图片放入 `/www/luci-static/maofan/background/`，支持 JPG、PNG 和 WebP。也可用 `wallpaper_mode` 选择 `local`、`gradient` 或 `custom`，自定义模式通过 `wallpaper_url` 设置图片地址。

## 25.12 构建与刷机

打开 **Build NX30 Pro 25.12 (64 MiB UBI)**，从成功运行的 **Artifacts** 下载镜像和 SHA-256 校验文件。构建会核对必装包、Honk 所需的 BTF、TCX 和 cgroup BPF，并要求工厂 UBI 镜像在 **52 MiB 以内**，为 64 MiB 分区留出余量。 [25.12 GitHub Actions](https://github.com/SUYUEM/nx30pro-openwrt/actions/workflows/build-nx30pro-25.12.yml)

下载前请核对版本和文件名。Releases 中标签以 `NX30Pro-ImmortalWrt-21.02-` 或旧前缀 `NX30Pro-ImmortalWrt-Pure-` 开头的镜像属于 21.02。25.12 镜像的文件名包含 `h3c_magic-nx30-pro-mtkuboot`。

| 镜像 | 使用场景 |
| --- | --- |
| `*h3c_magic-nx30-pro-mtkuboot-squashfs-factory.bin` | 在匹配布局的 MTK U-Boot Web 恢复入口首次刷入 |
| `*h3c_magic-nx30-pro-mtkuboot-squashfs-sysupgrade.bin` | 在相同 25.12 MTK/NMBM 布局中升级 |

刷机前备份原固件分区与配置，并用 `cat /proc/mtd` 确认 `ubi` 大小为 `04000000`。从 21.02 迁移时使用 25.12 的出厂配置。

| 出厂设置 | 25.12 默认值 |
| --- | --- |
| 管理地址 | `http://192.168.124.1` |
| 登录用户 | `root` |
| 主机名 | `NX 30 Pro`，局域网 DNS 别名为 `NX-30-Pro` |

首次登录后请更换出厂密码，再启用远程管理。Honk、ZeroTier 和 Tinyproxy 默认关闭。Honk 可从 **服务 → Honk** 配置，采用适合 256 MiB 内存的 `stockalloc` 构建，默认开启轻量的 `doona-lite` 面板（`http://<路由器IP>:9527/`），Clash API 默认监听回环地址，GeoIP 和 GeoSite 数据按实际规则选装。

使用 WireGuard 时，从 **网络 → 接口** 创建接口并添加管理设备的公钥。WAN 仅放行所选的 WireGuard UDP 端口，LuCI 和 SSH 从 VPN 访问。没有公网入口时，可在 **服务 → ZeroTier** 加入私有网络，再授权管理设备。 [WireGuard 配置](https://openwrt.org/docs/guide-user/services/vpn/wireguard/server) · [ZeroTier 起步](https://docs.zerotier.com/start/)

## 21.02 旧版

旧版基于 `hanwckf/immortalwrt-mt798x` 的 `openwrt-21.02` 分支，使用 Linux 5.4 和 Lua LuCI 模板，提供原厂 MTWiFi、硬件加速与默认 NX 界面。通过管理入口登录后直接进入 **主页** 仪表盘，其他管理页面沿用相同的界面风格。同一代码提交的 21.02 构建复用一个发布标签。21.02 构建产物使用 `*h3c_nx30pro-squashfs-factory.bin` 和 `*h3c_nx30pro-squashfs-sysupgrade.bin`，默认管理地址为 `http://192.168.1.1`，用户为 `root`，首次登录密码为空。 [21.02 云端构建](https://github.com/SUYUEM/nx30pro-openwrt/actions/workflows/build-nx30pro.yml) · [21.02 固件发布](https://github.com/SUYUEM/nx30pro-openwrt/releases)

旧版采集与 RPC 使用从 OpenWrt 23.05 回移植的 ucode 运行时，关闭了仪表盘在线更新提示。旧版可在 Linux 或 WSL2 中运行 `bash ./build-local.sh`，输出位于 `bin/targets/mediatek/mt7981/`。 [21.02 上游说明](README.upstream.md) · [许可证](COPYING)

## 构建文件

- [25.12 软件包和内核配置](configs/mt7981-nx30pro-25.12.config)
- [25.12 源码适配与镜像校验脚本](firmware/nx30pro-25.12/)
- [21.02 NX30 Pro 配置](configs/mt7981-nx30pro.config)
- [官方 OpenWrt 参考配置](configs/openwrt-official-nx30pro.config)
