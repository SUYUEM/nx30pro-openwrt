#!/usr/bin/env bash
set -e

# ==========================================================
# H3C Magic NX30 Pro · NX 主题与仪表盘本地编译脚本
# 推荐系统: Ubuntu 20.04 / 22.04 LTS (x86_64) 或 WSL2 / Docker
# ==========================================================

SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_FILE="$SOURCE_DIR/configs/mt7981-nx30pro.config"

echo "=== 1. 检查并安装编译依赖环境 ==="
if [ "$(id -u)" -eq 0 ]; then
    echo "请勿使用 root 用户直接编译！建议使用普通用户执行该脚本。"
    exit 1
fi

echo "正在更新系统包与编译依赖（可能需要 sudo 权限）..."
sudo apt update -y
sudo apt install -y ack antlr3 asciidoc autoconf automake autopoint binutils bison build-essential \
  bzip2 ccache clang clangd cmake cpio curl device-tree-compiler ecj fastjar flex gawk gettext gcc-multilib \
  g++-multilib git gperf haveged help2man intltool lib32gcc-s1 libc6-dev-i386 libelf-dev libglib2.0-dev \
  libgmp3-dev libltdl-dev libmpc-dev libmpfr-dev libncurses5-dev libncursesw5 libncursesw5-dev libreadline-dev \
  libssl-dev libtool lld lldb lrzsz mkisofs msmtp nano ninja-build p7zip p7zip-full patch pkgconf python3 \
  python3-pip python3-ply python3-docutils qemu-utils re2c rsync scons squashfs-tools subversion swig \
  texinfo uglifyjs upx-ucl unzip vim wget xmlto xxd zlib1g-dev

echo "=== 2. 进入当前 ImmortalWrt 源码目录 ==="
cd "$SOURCE_DIR"

echo "=== 3. 更新并安装 Feeds ==="
./scripts/feeds update -a
if [ -f feeds/openclash/luci-app-openclash/Makefile ] && ! grep -q '^PKG_BUILD_DEPENDS:=' feeds/openclash/luci-app-openclash/Makefile; then
    sed -i '/^PKG_BUILD_DIR:=/a PKG_BUILD_DEPENDS:=luci-base/host' feeds/openclash/luci-app-openclash/Makefile
fi
./scripts/feeds install -a

echo "=== 4. 应用 NX30 Pro 固件配置 ==="
cp -f "$CONFIG_FILE" .config

make defconfig
if grep -qx 'CONFIG_PACKAGE_dnsmasq=y' .config; then
    echo "CONFIG_PACKAGE_dnsmasq=y 与 dnsmasq-full 冲突" >&2
    exit 1
fi
for package in \
    luci-theme-maofan luci-app-maofan maofan-data ucode ucode-mod-fs ucode-mod-ubus ucode-mod-uci \
    dnsmasq-full dnsmasq_full_ipset luci-compat luci-app-openclash \
    bash ruby ruby-yaml ip-full ipset iptables-mod-tproxy kmod-ipt-tproxy kmod-tun kmod-inet-diag; do
    if ! grep -qx "CONFIG_PACKAGE_$package=y" .config; then
        echo "make defconfig 后未选中 $package" >&2
        exit 1
    fi
done

echo "=== 4.5 预置 OpenClash Mihomo (Meta) 内核 ==="
OPENCLASH_TMP="$(mktemp -d)"
trap 'rm -rf "$OPENCLASH_TMP"' EXIT
curl -fsSL --retry 3 --connect-timeout 15 \
    -o "$OPENCLASH_TMP/clash-linux-arm64.tar.gz" \
    "https://raw.githubusercontent.com/vernesong/OpenClash/core/master/meta/clash-linux-arm64.tar.gz"
tar -xzf "$OPENCLASH_TMP/clash-linux-arm64.tar.gz" -C "$OPENCLASH_TMP"
CORE_BIN="$(find "$OPENCLASH_TMP" -maxdepth 2 -type f \( -name 'clash' -o -name 'clash_meta' -o -name 'mihomo*' \) | head -n 1)"
if [ -z "$CORE_BIN" ] || [ ! -s "$CORE_BIN" ]; then
    echo "提取 OpenClash Meta (Mihomo) 内核失败" >&2
    exit 1
fi
mkdir -p files/etc/openclash/core
install -m 0755 "$CORE_BIN" files/etc/openclash/core/clash_meta
file files/etc/openclash/core/clash_meta | grep -qi 'ARM aarch64'

echo "=== 5. 预下载所有软件包缓存 ==="
make download -j8
find dl -type f -size -1024c -exec ls -l {} \;
find dl -type f -size -1024c -exec rm -f {} \;

echo "=== 6. 开始多线程编译 ==="
CPU_CORES=$(nproc)
echo "正在使用 $CPU_CORES 个线程进行编译..."
if ! make -j"$CPU_CORES"; then
    echo "多线程编译出错，切换单线程输出详细日志排查..."
    make -j1 V=s
fi

echo "=== 7. 编译完成！ ==="
echo "固件输出目录:"
ls -lh bin/targets/*/*/*.bin
