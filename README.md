# H3C Magic NX30 Pro (MT7981B) ImmortalWrt 固件构建指南

本项目基于 [hanwckf/immortalwrt-mt798x](https://github.com/hanwckf/immortalwrt-mt798x) 源码，为 **新华三 H3C Magic NX30 Pro**（联发科 Filogic 820 / MT7981B 芯片）提供完整的 OpenWrt / ImmortalWrt 固件定制与自动化构建方案。

---

## 硬件与固件特性

- **处理器**：MediaTek MT7981B (Filogic 820, 双核 A53 @ 1.3GHz)
- **内存 / 闪存**：256MB DDR3 / 128MB SPI-NAND
- **无线规格**：AX3000 (2.4G 574Mbps + 5G 2402Mbps, 160MHz 频宽)
- **加速特性**：
  - MediaTek 原厂 MTWiFi 无线驱动（支持 Warp 硬件加速、802.11k/v/r 漫游支持）
  - 双 PPE 硬件 NAT (HWNAT) 芯片级全速线速转发
  - MTK 硬件 QoS 支持 (`luci-app-eqos-mtk`)
- **Web 管理界面**：集成中文 LuCI 与 Argon 美化主题

---

## 目录结构说明

```tree
nx30pro/
├── .github/
│   └── workflows/
│       └── build-nx30pro.yml       # GitHub Actions 云端全自动编译工作流
├── configs/
│   └── mt7981-nx30pro.config       # NX30 Pro 专属精简与全功能配置文件
├── scripts/
│   ├── diy-part1.sh                # 编译前自定义源 (Feeds) 脚本
│   └── diy-part2.sh                # 编译前系统设置 (IP/主机名/WiFi/时区) 脚本
├── build-local.sh                  # Linux / WSL2 本地一键编译脚本
├── Dockerfile                      # 容器化独立编译环境
└── README.md                       # 说明文档与刷机指南
```

---

## 编译方式

### 方式一：GitHub Actions 云端全自动编译（推荐，最省心）

无需本地配置庞大的 Linux 交叉编译环境与 30GB+ 存储空间，直接利用 GitHub Actions 免费算力编译出 `.bin` 固件。

1. 在 GitHub 上新建一个仓库（例如命名为 `nx30pro-immortalwrt`）。
2. 将当前目录下的所有文件上传推送到你的 GitHub 仓库：
   ```bash
   git init
   git add .
   git commit -m "feat: init nx30pro immortalwrt build workflow"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/nx30pro-immortalwrt.git
   git push -u origin main
   ```
3. 打开 GitHub 仓库页面，点击顶部的 **Actions** 标签。
4. 在左侧选择 **Build H3C NX30 Pro ImmortalWrt Firmware**，点击右侧的 **Run workflow** 按钮启动构建。
5. 编译完成后，固件 `.bin` 会自动发布在 **Releases** 以及工作流的 **Artifacts** 中，点击即可直接下载。

---

### 方式二：本地 Linux / WSL2 / Ubuntu 编译

如果你在本地使用 Ubuntu 20.04/22.04 LTS 或 Windows WSL2：

1. 打开终端，进入本项目目录：
   ```bash
   chmod +x build-local.sh scripts/*.sh
   ./build-local.sh
   ```
2. 或手动分步执行：
   ```bash
   # 1. 安装基础工具链
   sudo apt update
   sudo apt install -y ack antlr3 asciidoc autoconf automake autopoint binutils bison build-essential \
     bzip2 ccache clang clangd cmake cpio curl device-tree-compiler ecj fastjar flex gawk gettext gcc-multilib \
     g++-multilib git gperf haveged help2man intltool lib32gcc-s1 libc6-dev-i386 libelf-dev libglib2.0-dev \
     libgmp3-dev libltdl-dev libmpc-dev libmpfr-dev libncurses5-dev libncursesw5 libncursesw5-dev libreadline-dev \
     libssl-dev libtool lld lldb lrzsz mkisofs msmtp nano ninja-build p7zip p7zip-full patch pkgconf python3 \
     python3-pip python3-ply python3-docutils qemu-utils re2c rsync scons squashfs-tools subversion swig \
     texinfo uglifyjs upx-ucl unzip vim wget xmlto xxd zlib1g-dev

   # 2. 克隆源码并更新 Feeds
   git clone --depth 1 -b openwrt-21.02 https://github.com/hanwckf/immortalwrt-mt798x.git openwrt
   cd openwrt
   ./scripts/feeds update -a && ./scripts/feeds install -a

   # 3. 加载 NX30 Pro 配置
   cp -f ../configs/mt7981-nx30pro.config .config
   make defconfig

   # 4. 预下载与编译
   make download -j8
   make -j$(nproc) || make -j1 V=s
   ```
3. 编译生成的固件存放在：`openwrt/bin/targets/mediatek/mt7981/`。

---

### 方式三：直接获取官方已编译好的固件（即刻可用）

如果无需定制内核模块，可以直接使用 ImmortalWrt 官方固件生成器下载：
- **ImmortalWrt 固件选择器**：[https://firmware-selector.immortalwrt.org/?target=mediatek%2Ffilogic&id=h3c_magic-nx30-pro](https://firmware-selector.immortalwrt.org/?target=mediatek%2Ffilogic&id=h3c_magic-nx30-pro)
- **OpenWrt 官方支持页面**：[https://openwrt.org/toh/h3c/magic_nx30_pro](https://openwrt.org/toh/h3c/magic_nx30_pro)

---

## 固件文件类型与刷机说明

| 文件后缀 / 名称 | 适用场景 |
| :--- | :--- |
| `*-squashfs-factory.bin` | **首次刷入**：在 U-Boot Web 恢复模式或原厂 Telnet/SSH 刷机时使用 |
| `*-squashfs-sysupgrade.bin` | **日常升级**：已在 OpenWrt/ImmortalWrt 系统内，通过“系统 -> 备份/升级”更新固件 |
| `*-initramfs-recovery.itb` | **内存救援镜像**：用于 TFTP 引导或无需写入 Flash 的临时测试 |

### U-Boot 刷机步骤：
1. 路由器断电。
2. 用牙签按住背后的 **Reset 重置键**不松手，然后插上电源。
3. 保持按住约 5~8 秒，待指示灯出现闪烁或常亮后松开。
4. 用网线连接电脑与路由器的 LAN 口，将电脑网卡 IPv4 手动设为静态 IP：
   - IP 地址：`192.168.1.2`
   - 子网掩码：`255.255.255.0`
   - 网关：`192.168.1.1`
5. 浏览器访问 `http://192.168.1.1` 进入 U-Boot Web 恢复页面。
6. 点击“选择文件”，上传生成的 `factory.bin` 固件，点击 Update / 刷入，等待 2-3 分钟自动重启完成。
7. 刷入完成后，将电脑网卡改为**自动获取 IP (DHCP)**，浏览器访问 `http://192.168.1.1` 即可进入系统。

### 默认登录信息：
- **管理后台**：`http://192.168.1.1` 或 `http://immortalwrt.lan`
- **默认用户名**：`root`
- **默认密码**：`无`（首次登录直接回车进入，建议在系统中修改密码）
- **默认 WiFi 名称**：`NX30Pro-2.4G` / `NX30Pro-5G`（默认无密码）
