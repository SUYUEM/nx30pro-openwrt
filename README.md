# H3C Magic NX30 Pro · NX ImmortalWrt 固件

面向新华三 **H3C Magic NX30 Pro**（MediaTek MT7981B / Filogic 820）的 ImmortalWrt 21.02 固件。基于 `hanwckf/immortalwrt-mt798x` 的 `openwrt-21.02` 分支，使用 Linux 5.4，集成原厂 MTWiFi、MTK 硬件加速和 NX 金龙主题。 [上游源码](https://github.com/hanwckf/immortalwrt-mt798x/tree/openwrt-21.02)

| 功能 | 内容 |
| --- | --- |
| 无线网络 | MediaTek MTWiFi 驱动与 mtwifi-cfg，在 LuCI 中管理无线网络 |
| 硬件加速 | MediaTek 双 PPE 硬件 NAT 和联发科硬件 QoS（`luci-app-eqos-mtk`） |
| NX 主题 | 金龙图标、深浅色模式，登录后直接进入主页仪表盘 |
| 主页仪表盘 | WAN 实时速率、设备流量、实时连接明细、静态 DHCP 租约和 NAT 检测 |

在 **主页 → 连接数 → 查看明细**，可以按终端、TCP／UDP 或连接状态筛选，也可搜索设备名、IP 或端口。启用硬件卸载后，连接表可能只显示部分连接。

NX 主题基于 MaoFan，使用适配 21.02 的 Lua LuCI 模板。近期从上游回移了 IPv6 连接归属、设备流量漏采修复、图表刻度、终端图标和手动接入方式标注。 [MaoFan 上游](https://github.com/huladabang/luci-theme-maofan/tree/b33a9d7f4b9b2518cc1bec6f75d4848eb38e1770)

采集和壁纸设置保存在 `/etc/config/maofan`，修改后可运行 `/etc/init.d/maofan-collector restart`。本地壁纸放入 `/www/luci-static/maofan/background/`，支持 JPG、PNG 和 WebP。可用 `wallpaper_mode` 选择 `local`、`gradient` 或 `custom`，自定义模式通过 `wallpaper_url` 设置图片地址。

## 下载与刷机

在 GitHub Releases 下载固件。当前标签以 `NX30Pro-ImmortalWrt-21.02-` 开头，较早的 21.02 发布使用 `NX30Pro-ImmortalWrt-Pure-` 前缀。刷机前备份配置及原厂分区，核对机型及 MTK U-Boot 的 64 MiB UBI 布局。 [固件发布](https://github.com/SUYUEM/nx30pro-openwrt/releases) · [U-Boot 项目](https://github.com/hanwckf/bl-mt798x)

| 镜像 | 使用场景 |
| --- | --- |
| `*h3c_nx30pro-squashfs-factory.bin` | 从匹配布局的 MTK U-Boot Web 恢复页面刷入 |
| `*h3c_nx30pro-squashfs-sysupgrade.bin` | 从同机型、同布局的 ImmortalWrt 21.02 升级 |

| 当前源码的出厂设置 | 默认值 |
| --- | --- |
| 管理地址 | `http://192.168.124.1` |
| 登录用户 | `root` |
| 初始密码 | 已预置，可在系统设置中更改 |

新刷入或恢复出厂设置时使用上述默认值。保留配置升级时沿用原有管理地址和 root 密码。

## 构建

GitHub Actions 使用上游 MT7981 配置构建 NX30 Pro 固件。同一代码提交的构建复用一个发布标签。也可在 Linux 或 WSL2 中运行 `bash ./build-local.sh`，输出位于 `bin/targets/mediatek/mt7981/`。 [GitHub Actions](https://github.com/SUYUEM/nx30pro-openwrt/actions/workflows/build-nx30pro.yml)

- [NX30 Pro 配置](configs/mt7981-nx30pro.config)
- [官方 OpenWrt 参考配置](configs/openwrt-official-nx30pro.config)
- [上游说明](README.upstream.md)
- [许可证](COPYING)
