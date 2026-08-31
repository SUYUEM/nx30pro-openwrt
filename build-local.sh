#!/usr/bin/env bash
set -e

# ==========================================================
# H3C Magic NX30 Pro 满血性能 + Glass 磨砂玻璃主题 本地一键编译脚本
# 推荐系统: Ubuntu 20.04 / 22.04 LTS (x86_64) 或 WSL2 / Docker
# ==========================================================

REPO_URL="https://github.com/hanwckf/immortalwrt-mt798x.git"
REPO_BRANCH="openwrt-21.02"
WORK_DIR="$(pwd)/openwrt-build"
CONFIG_FILE="$(pwd)/configs/mt7981-nx30pro.config"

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

echo "=== 2. 克隆 hanwckf/immortalwrt-mt798x 源码 ==="
if [ ! -d "$WORK_DIR" ]; then
    git clone --depth 1 -b "$REPO_BRANCH" "$REPO_URL" "$WORK_DIR"
fi
cd "$WORK_DIR"

echo "=== 3. 更新并安装 Feeds ==="
./scripts/feeds update -a
./scripts/feeds install -a

echo "=== 4. 添加 luci-theme-glass 磨砂玻璃主题 ==="
rm -rf package/luci-theme-glass
git clone --depth=1 https://github.com/rchen14b/luci-theme-glass.git package/luci-theme-glass

echo "=== 5. 应用 NX30 Pro 专属配置 ==="
if [ -f "$CONFIG_FILE" ]; then
    cp -f "$CONFIG_FILE" .config
fi

make defconfig

echo "=== 6. 预下载所有软件包缓存 ==="
make download -j8
find dl -size -1024c -exec ls -l {} \;
find dl -size -1024c -exec rm -f {} \;

echo "=== 7. 开始多线程编译 ==="
CPU_CORES=$(nproc)
echo "正在使用 $CPU_CORES 个线程进行编译..."
if ! make -j"$CPU_CORES"; then
    echo "多线程编译出错，切换单线程输出详细日志排查..."
    make -j1 V=s
fi

echo "=== 8. 编译完成！ ==="
echo "固件输出目录:"
ls -lh bin/targets/*/*/*.bin
