#!/bin/bash
# Description: OpenWrt DIY script part 1 (Before Update feeds)

# Clean pure stock build without extra third-party themes
rm -rf package/luci-theme-glass package/luci-theme-argon
