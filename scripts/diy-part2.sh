#!/bin/bash
# Description: OpenWrt DIY script part 2 (After Update feeds & Before compile)

# 1. Set default hostname
sed -i 's/OpenWrt/NX30-Pro/g' package/base-files/files/bin/config_generate 2>/dev/null || true
sed -i 's/ImmortalWrt/NX30-Pro/g' package/base-files/files/bin/config_generate 2>/dev/null || true

# 2. Set default timezone to Asia/Shanghai (CST-8)
sed -i "s/'UTC'/'CST-8'/g" package/base-files/files/bin/config_generate 2>/dev/null || true
sed -i "s/timezone='0'/timezone='CST-8'/g" package/base-files/files/bin/config_generate 2>/dev/null || true
sed -i "s/zonename='UTC'/zonename='Asia\/Shanghai'/g" package/base-files/files/bin/config_generate 2>/dev/null || true
