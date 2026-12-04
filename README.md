# H3C Magic NX30 Pro · ImmortalWrt 固件

面向 **新华三 H3C Magic NX30 Pro**（MediaTek MT7981B / Filogic 820）的 ImmortalWrt 固件。项目基于 `hanwckf/immortalwrt-mt798x` 的 `openwrt-21.02` 分支，保留原厂 MTWiFi 驱动和联发科硬件加速，并集成适配 Lua LuCI 的 NX 主题和家庭网络仪表盘。 [上游源码](https://github.com/hanwckf/immortalwrt-mt798x/tree/openwrt-21.02)

上游 `openwrt-21.02` 源码已合并到仓库根目录。本地和 GitHub Actions 都编译当前检出的源码，LuCI 等软件包仍由 `feeds.conf.default` 定义的 feeds 提供。上游构建依赖和许可证见 [README.upstream.md](README.upstream.md) 和 [COPYING](COPYING)。

---

## 固件特性

- **无线网络**使用联发科原厂 MTWiFi 驱动和 `mtwifi-cfg`，可在 LuCI 中配置。
- **硬件转发与流控**集成联发科双 PPE 硬件 NAT 和 `luci-app-eqos-mtk`。
- **NX 主题**使用金色 Q 版中国小龙图标，支持深浅色、桌面折叠侧栏、移动菜单和登录壁纸。可在 LuCI 中手动切换。
- **NX 仪表盘**提供 WAN 速率、设备流量、实时连接明细、静态 DHCP 租约管理和 NAT 检测。

---

## 目录结构说明

```tree
nx30pro/
├── .github/
│   └── workflows/
│       └── build-nx30pro.yml              # GitHub Actions 云端一键全自动编译工作流
├── defconfig/                             # 上游设备基础配置
├── package/                               # 固件软件包、驱动与 NX 界面
├── target/                                # 硬件目标与镜像定义
├── feeds.conf.default                     # 上游软件包源配置
├── configs/
│   ├── mt7981-nx30pro.config              # NX30 Pro 本地构建配置
│   └── openwrt-official-nx30pro.config    # 官方 OpenWrt 配置参考
├── scripts/
│   ├── diy-part1.sh                       # 编译前自定义源脚本
│   └── diy-part2.sh                       # 编译前系统设置 (IP/主机名/时区)
├── build-local.sh                         # Linux / WSL2 本地一键编译脚本
├── Dockerfile                             # 容器化独立编译环境
├── README.upstream.md                     # 上游说明
└── README.md                              # 说明文档与刷机指南
```

---

## GitHub Actions 构建与固件下载

推送到 `main` 会自动构建 NX30 Pro 固件。也可在 Actions 中打开 **Build H3C NX30 Pro ImmortalWrt Firmware**，点击 **Run workflow** 手动构建。成功后可从该次运行的 Artifacts 或 Releases 下载固件。[Actions](https://github.com/SUYUEM/nx30pro-openwrt/actions) · [Releases](https://github.com/SUYUEM/nx30pro-openwrt/releases)

在 Linux 文件系统中检出仓库，进入根目录后运行 `bash ./build-local.sh`。使用 WSL2 时，可检出到 Linux 主目录。固件输出位于当前仓库的 `bin/targets/mediatek/mt7981/`。

## 启用 NX 主题

登录 LuCI 后，打开 **系统 → 系统 → 语言和界面**，在主题选项中选择 **NX**，保存并应用。可以在同一页面切换其他已安装主题。

打开 **NX 仪表盘 → 连接数 → 查看明细** 会弹出实时连接明细。可以按终端、TCP/UDP 和连接状态筛选，也可以搜索设备名、IP 或端口。采集服务配置保存在 `/etc/config/maofan`，修改后可运行 `/etc/init.d/maofan-collector restart` 使变更生效。硬件卸载后的连接可能无法由 conntrack 完整统计，设备流量以页面标注的数据源为准。

登录页优先使用本地壁纸，其次读取采集服务缓存的 Bing 每日壁纸，离线时使用内置渐变。将 `.jpg`、`.jpeg`、`.png` 或 `.webp` 放到路由器的 `/www/luci-static/maofan/background/` 即可使用本地壁纸，也可以在 `/etc/config/maofan` 中将 `wallpaper_mode` 设为 `local`、`gradient` 或 `custom`。`custom` 模式需要同时设置 `wallpaper_url`。

主题和仪表盘基于 [MaoFan 1.0.0](https://github.com/SUYUEM/luci-theme-maofan/tree/83856ed270a5747fe1d4b08844e6bdce694c590f)。采集和 RPC 使用从 [OpenWrt 23.05](https://github.com/openwrt/openwrt/blob/openwrt-23.05/package/utils/ucode/Makefile) 回移植的 ucode 运行时，LuCI 仍使用 21.02 的 Lua 模板。

此版本默认关闭仪表盘的在线更新提示，避免使用面向新版 LuCI 的上游安装包。移植版随本仓库固件更新。

---

## 固件输出文件与刷机说明

| 固件文件名 | 适用场景 |
| :--- | :--- |
| `*h3c_nx30pro-squashfs-factory.bin` | **首次刷入**：在 U-Boot Web 恢复控制台上传刷入 |
| `*h3c_nx30pro-squashfs-sysupgrade.bin` | **日常升级**：在 OpenWrt 系统后台“系统 -> 备份/升级”页面直接升级 |

### 默认登录信息：
- **管理后台**：`http://192.168.1.1`
- **默认用户名**：`root`
- **默认密码**：`无`（首次登录密码为空，直接回车即可进入）
