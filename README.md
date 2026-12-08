# NX 固件 · H3C Magic NX30 Pro

NX 是面向新华三 **H3C Magic NX30 Pro**（MT7981B）的 ImmortalWrt 21.02 固件。它基于 Linux 5.4，集成联发科原厂 MTWiFi、双 PPE 硬件 NAT 和硬件 QoS。登录 LuCI 后直接进入 **NX 主页**，可查看全家的网络状态、设备流量和实时连接。 [下载固件](https://github.com/SUYUEM/nx30pro-openwrt/releases/latest)

## 固件功能

- **无线与加速**。在 LuCI 中通过 mtwifi-cfg 管理原厂 MTWiFi，支持 MTK 双 PPE 硬件 NAT 和硬件 QoS。
- **OpenClash（Mihomo 内核）**。内置 `luci-app-openclash` 与 `dnsmasq-full`，并预置 Mihomo (Meta) `linux-arm64` 内核，开箱可用（开启透明代理时请按需关闭或绕过 MTK HWNAT）。
- **NX 主页**。XF 双色图标、浅色／深色／跟随系统外观、WAN 实时速率、设备流量、物理端口状态和 NAT 检测。
- **实时连接明细**。按终端、TCP／UDP 和连接状态筛选，支持按设备名、IPv4、IPv6 或端口搜索。硬件卸载的流量可能绕过部分内核统计。
- **终端管理**。查看设备详情，分配静态 DHCP 地址，设置终端图标和接入方式标注。

NX 基于 MaoFan 移植，采用适配 ImmortalWrt 21.02 的 Lua LuCI 模板。 [ImmortalWrt 源码](https://github.com/hanwckf/immortalwrt-mt798x/tree/openwrt-21.02) · [MaoFan 上游](https://github.com/huladabang/luci-theme-maofan)

## 下载与安装

从 Releases 下载与路由器对应的文件。刷机前备份现有配置及原厂分区，并确认设备为 **H3C Magic NX30 Pro**，使用 **MTK U-Boot / 64 MiB UBI** 布局。 [所有固件版本](https://github.com/SUYUEM/nx30pro-openwrt/releases) · [MTK U-Boot](https://github.com/hanwckf/bl-mt798x)

| 文件名后缀 | 使用场景 |
| --- | --- |
| `h3c_nx30pro-squashfs-factory.bin` | 在匹配布局的 MTK U-Boot Web 恢复页刷入 |
| `h3c_nx30pro-squashfs-sysupgrade.bin` | 在同机型、同布局的 ImmortalWrt 21.02 系统中升级 |

### 首次登录

全新安装或恢复出厂后，在 LAN 侧访问 `http://192.168.124.1`，使用 `root` 和预置初始密码登录。登录后可在 LuCI 的 **系统 → 管理权** 更改密码。保留配置升级时，继续使用原有管理地址和密码。

### 采集与壁纸

采集和壁纸选项保存在 `/etc/config/maofan`。修改后可运行 `/etc/init.d/maofan-collector restart`。本地壁纸放在 `/www/luci-static/maofan/background/`，支持 JPG、PNG 和 WebP。可将 `wallpaper_mode` 设为 `local`、`gradient` 或 `custom`，自定义图片地址由 `wallpaper_url` 指定。

## 构建

GitHub Actions 为 NX30 Pro 生成镜像，每个源码提交对应一个固件发布。也可在 Linux 或 WSL2 中运行 `bash ./build-local.sh`，镜像位于 `bin/targets/mediatek/mt7981/`。 [GitHub Actions](https://github.com/SUYUEM/nx30pro-openwrt/actions/workflows/build-nx30pro.yml)

- [NX30 Pro 配置](configs/mt7981-nx30pro.config)
- [官方 OpenWrt 参考配置](configs/openwrt-official-nx30pro.config)
- [上游说明](README.upstream.md)
- [许可证](COPYING)
