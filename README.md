# H3C Magic NX30 Pro 满血版 ImmortalWrt 固件（集成 Glass 磨砂玻璃主题）

本项目基于 **[hanwckf/immortalwrt-mt798x](https://github.com/hanwckf/immortalwrt-mt798x)** 源码，为 **新华三 H3C Magic NX30 Pro**（联发科 MT7981B / Filogic 820）定制打造：**满血原厂无线信号 + 双 PPE 硬件加速 + Apple 灵感 Glass 磨砂玻璃主题**。

---

## 🎨 视觉与核心特性

- **✨ Glass 磨砂玻璃形态主题**（[rchen14b/luci-theme-glass](https://github.com/rchen14b/luci-theme-glass)）：
  - 采用 Apple visionOS / macOS 风格的毛玻璃面板（`backdrop-filter: blur()`）
  - 半透明质感控件、精致 0.5px 发光边框与磨砂侧边栏
  - 顶部导航栏支持**实时状态指示器**（CPU 负载、内存占用、实时 WAN 上下行流量）
  - 支持 **Auto（跟随系统）/ Light（明亮）/ Dark（暗黑）** 模式一键切换
- **📶 联发科原厂 MTWiFi 闭源驱动 (7.6.6.1)** 与 `mtwifi-cfg`：满血发射功率与 160MHz 频宽，信号强劲。
- **⚡ 双 PPE 硬件 NAT (HWNAT)**：芯片级硬件线速转发，千兆带宽跑满时 CPU 占用 0%。
- **🎯 联发科硬件 QoS (流控)**：集成 `luci-app-eqos-mtk`，硬件级限速与延迟保障。

---

## 目录结构说明

```tree
nx30pro/
├── .github/
│   └── workflows/
│       └── build-nx30pro.yml              # GitHub Actions 云端一键全自动编译工作流
├── configs/
│   ├── mt7981-nx30pro.config              # 满血闭源版配置 (含 Glass 主题 + MTWiFi + HWNAT)
│   └── openwrt-official-nx30pro.config    # 官方纯净开源版配置
├── scripts/
│   ├── diy-part1.sh                       # 编译前自动拉取 luci-theme-glass 主题
│   └── diy-part2.sh                       # 编译前系统设置 (IP/主机名/时区)
├── build-local.sh                         # Linux / WSL2 本地一键编译脚本
├── Dockerfile                             # 容器化独立编译环境
└── README.md                              # 说明文档与刷机指南
```

---

## 触发云端自动构建 (GitHub Actions)

1. 打开 GitHub 仓库 Actions 页面：[https://github.com/SUYUEM/nx30pro-openwrt/actions](https://github.com/SUYUEM/nx30pro-openwrt/actions)
2. 点击左侧的 **Build H3C NX30 Pro ImmortalWrt Firmware**。
3. 点击右侧的 **Run workflow** 按钮启动构建。
4. 编译完成后，在 **Releases** 即可直接下载集成了 Glass 磨砂玻璃主题的满血固件 `.bin`。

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
- **主题设置**：登录后自动呈现 Glass 磨砂玻璃界面，可在顶部导航栏直接点击太阳/月亮图标切换明暗模式。
