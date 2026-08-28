# H3C Magic NX30 Pro 满血版 ImmortalWrt 固件构建

本项目基于 **[hanwckf/immortalwrt-mt798x](https://github.com/hanwckf/immortalwrt-mt798x)** 源码，为 **新华三 H3C Magic NX30 Pro**（联发科 MT7981B / Filogic 820）定制打造**满血信号与最高转发性能**的 OpenWrt / ImmortalWrt 固件。

---

## 🚀 满血核心三大特性确认

| 特性 | 实现方式与组件 | 核心优势 |
| :--- | :--- | :--- |
| **📶 原厂闭源无线驱动** | `kmod-mt_wifi` (7.6.6.1) + `mtwifi-cfg` (`luci-app-mtwifi-cfg`) | 发射功率完全释放，功放调校完整，支持 160MHz 满血频宽、Warp 无线硬件加速与 802.11k/v 漫游。**无线信号与穿墙能力远超开源 mac80211 驱动**。 |
| **⚡ 双 PPE 硬件 NAT (HWNAT)** | `kmod-mediatek_hnat` + `luci-app-hwnat` | 开启双 PPE 硬件线速转发（高达 32K 连接表），有线与无线数据全部由硬件芯片加速，千兆带宽打满时 CPU 占用近乎 0%。 |
| **🎯 联发科硬件 QoS (流控)** | `luci-app-eqos-mtk` | 基于 MTK 原厂 PPE 硬件流控限速，不占用 CPU 算力即可实现多设备智能带宽均衡与游戏低延迟保障。 |

---

## 目录结构说明

```tree
nx30pro/
├── .github/
│   └── workflows/
│       └── build-nx30pro.yml              # GitHub Actions 云端一键全自动编译工作流
├── configs/
│   ├── mt7981-nx30pro.config              # 满血闭源版配置 (MTWiFi + HWNAT + 硬件QoS)
│   └── openwrt-official-nx30pro.config    # 官方纯净开源版配置 (开源 mac80211)
├── scripts/
│   ├── diy-part1.sh                       # 编译前自定义源 (Feeds) 脚本
│   └── diy-part2.sh                       # 编译前系统设置 (IP/主机名/时区) 脚本
├── build-local.sh                         # Linux / WSL2 本地一键编译脚本
├── Dockerfile                             # 容器化独立编译环境
└── README.md                              # 说明文档与刷机指南
```

---

## 触发云端自动构建 (GitHub Actions)

1. 打开 GitHub 仓库 Actions 页面：[https://github.com/SUYUEM/nx30pro-openwrt/actions](https://github.com/SUYUEM/nx30pro-openwrt/actions)
2. 点击左侧的 **Build H3C NX30 Pro ImmortalWrt Firmware**。
3. 点击右侧的 **Run workflow** 按钮：
   - 源码仓库默认填：`https://github.com/hanwckf/immortalwrt-mt798x.git`
   - 分支默认填：`openwrt-21.02`
   - 配置文件默认填：`configs/mt7981-nx30pro.config`
4. 点击绿色的 **Run workflow** 开始编译。
5. 编译完成后，固件包会自动发布在 **Releases** 中，直接下载 `.bin` 即可刷机！

---

## 固件输出文件与刷机说明

| 固件文件名 | 适用场景 |
| :--- | :--- |
| `*h3c_nx30pro-squashfs-factory.bin` | **首次刷入**：在 U-Boot Web 控制台上传刷入 |
| `*h3c_nx30pro-squashfs-sysupgrade.bin` | **日常升级**：在 OpenWrt 系统后台“备份/升级”页面直接升级 |

### U-Boot 刷机步骤：
1. 路由器断电。
2. 用牙签按住背后的 **Reset 重置键**不松手，插上电源。
3. 保持按住约 5~8 秒，待指示灯闪烁或常亮后松开。
4. 电脑网线连接路由器 LAN 口，设置电脑 IPv4 静态 IP：`192.168.1.2 / 255.255.255.0`。
5. 浏览器访问 `http://192.168.1.1` 进入 U-Boot 恢复界面。
6. 上传 `*factory.bin` 固件，点击 Update 刷入，等待 2-3 分钟自动重启。
7. 重启后将电脑改回自动获取 IP，访问 `http://192.168.1.1`（默认用户名：`root`，密码：`无`）。
