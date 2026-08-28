#!/bin/bash
# Description: OpenWrt DIY script part 2 (After Update feeds & Before compile)

# 1. Modify default IP (Default is 192.168.1.1, uncomment to change to 192.168.6.1 or another IP)
# sed -i 's/192.168.1.1/192.168.6.1/g' package/base-files/files/bin/config_generate

# 2. Modify default Hostname
sed -i 's/ImmortalWrt/NX30-Pro/g' package/base-files/files/bin/config_generate

# 3. Set timezone to Asia/Shanghai
sed -i "s/'UTC'/'CST-8'/g" package/base-files/files/bin/config_generate
sed -i "s/timezone='0'/timezone='CST-8'/g" package/base-files/files/bin/config_generate
sed -i "s/zonename='UTC'/zonename='Asia\/Shanghai'/g" package/base-files/files/bin/config_generate

# 4. Modify default WiFi name
sed -i 's/ImmortalWrt-2.4G/NX30Pro-2.4G/g' package/mtk/applications/mtwifi-cfg/files/mtwifi.sh 2>/dev/null || true
sed -i 's/ImmortalWrt-5G/NX30Pro-5G/g' package/mtk/applications/mtwifi-cfg/files/mtwifi.sh 2>/dev/null || true

# 5. Fix Argon theme default if present
sed -i 's/luci-theme-bootstrap/luci-theme-argon/g' feeds/luci/collections/luci/Makefile 2>/dev/null || true
