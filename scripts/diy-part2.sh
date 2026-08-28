#!/bin/bash
# Description: OpenWrt DIY script part 2 (After Update feeds & Before compile)

# 1. Modify default Hostname
sed -i 's/ImmortalWrt/NX30-Pro/g' package/base-files/files/bin/config_generate

# 2. Set timezone to Asia/Shanghai
sed -i "s/'UTC'/'CST-8'/g" package/base-files/files/bin/config_generate
sed -i "s/timezone='0'/timezone='CST-8'/g" package/base-files/files/bin/config_generate
sed -i "s/zonename='UTC'/zonename='Asia\/Shanghai'/g" package/base-files/files/bin/config_generate

# 3. Modify default WiFi name
sed -i 's/ImmortalWrt-2.4G/NX30Pro-2.4G/g' package/mtk/applications/mtwifi-cfg/files/mtwifi.sh 2>/dev/null || true
sed -i 's/ImmortalWrt-5G/NX30Pro-5G/g' package/mtk/applications/mtwifi-cfg/files/mtwifi.sh 2>/dev/null || true
