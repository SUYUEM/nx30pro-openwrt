# H3C Magic NX30 Pro 最新 OpenWrt 官方固件构建

本项目基于 **[OpenWrt 官方最新源码](https://github.com/openwrt/openwrt)**（master / openwrt-24.10 / 25.x 系列），为 **新华三 H3C Magic NX30 Pro**（MediaTek MT7981B / Filogic 820 芯片）提供完整的自动化构建方案与固件适配。

---

## 硬件与最新系统特性

- **处理器**：MediaTek MT7981B (Filogic 820, 2× ARM Cortex-A53 @ 1.3GHz)
- **内核版本**：Linux Kernel 6.6+ (最新官方内核与安全补丁)
- **网络与无线**：
  - mac80211 原生开源驱动（`kmod-mt7915e`），支持 160MHz 频宽、802.11ax Wi-Fi 6
  - MTK WED (Wireless Ethernet Dispatcher) 无线/有线硬件卸载与 NAT 硬件加速
  - NFTables (Firewall 4) 现代防火墙与 Flow Offloading 硬件流量卸载
- **分区适配**：
  - 原厂/标准分区布局 (`h3c_magic-nx30-pro`)
  - 114M UBI 大分区布局 (`h3c_magic-nx30-pro-114m-ubootmod`)
- **Web 管理界面**：集成最新 LuCI Web 管理后台与中文语言包

---

## 目录结构说明

```tree
nx30pro/
├── .github/
│   └── workflows/
│       └── build-nx30pro.yml              # GitHub Actions 云端一键全自动编译工作流
├── configs/
│   ├── openwrt-official-nx30pro.config    # 官方 OpenWrt 最新版本配置 (master/24.10/25.x)
│   └── mt7981-nx30pro.config              # ImmortalWrt (Hanwckf 21.02) 备用配置
├── scripts/
│   ├── diy-part1.sh                       # 编译前自定义源 (Feeds) 脚本
│   └── diy-part2.sh                       # 编译前系统设置 (IP/主机名/时区) 脚本
├── build-local.sh                         # Linux / WSL2 本地一键编译脚本
├── Dockerfile                             # 容器化独立编译环境
└── README.md                              # 说明文档与刷机指南
```

---

## 触发云端自动构建 (GitHub Actions)

1. 打开 GitHub 仓库页面：[https://github.com/SUYUEM/nx30pro-openwrt](https://github.com/SUYUEM/nx30pro-openwrt)
2. 点击顶部的 **Actions** 标签。
3. 在左侧选择 **Build H3C NX30 Pro OpenWrt Firmware**。
4. 点击右侧的 **Run workflow** 下拉框：
   - **源码仓库**：`https://github.com/openwrt/openwrt.git`（默认）
   - **分支**：`master`（或 `openwrt-24.10`）
   - **配置文件**：`configs/openwrt-official-nx30pro.config`（默认）
5. 点击绿色的 **Run workflow** 按钮启动构建。
6. 编译完成后，固件包会自动发布在 **Releases** 中，直接下载 `.bin` 即可刷机！

---

## 固件输出文件与刷机说明

| 固件文件名 | 适用场景 |
| :--- | :--- |
| `*h3c_magic-nx30-pro-squashfs-factory.bin` | **标准分区首次刷入**：在 U-Boot Web 控制台或 TFTP 模式刷入 |
| `*h3c_magic-nx30-pro-squashfs-sysupgrade.bin` | **标准分区日常升级**：在 OpenWrt 系统后台“备份/升级”页面直接刷入 |
| `*114m-ubootmod-squashfs-factory.bin` | **114M 大分区首次刷入**：配合 114M U-Boot 固件刷入，享受超大插件存储空间 |
| `*114m-ubootmod-squashfs-sysupgrade.bin` | **114M 大分区日常升级**：已刷 114M 固件后的系统内升级 |

### U-Boot 刷机步骤：
1. 路由器断电。
2. 用牙签按住机身背面的 **Reset 重置键**不松手，插上电源。
3. 保持按住约 5~8 秒，指示灯状态改变后松开。
4. 电脑网线连接路由器 LAN 口，设置电脑 IPv4 静态 IP：`192.168.1.2 / 255.255.255.0`。
5. 浏览器访问 `http://192.168.1.1` 进入 U-Boot 恢复界面。
6. 上传对应的 `factory.bin` 固件，点击 Update 刷入，等待 2-3 分钟自动重启。
7. 重启后将电脑改回自动获取 IP，访问 `http://192.168.1.1`（默认用户名：`root`，密码：`无`）。
