#!/bin/bash
# Description: OpenWrt DIY script part 1 (Before Update feeds)

# Add luci-theme-glass (Apple-inspired glassmorphism theme)
rm -rf package/luci-theme-glass
git clone --depth=1 https://github.com/rchen14b/luci-theme-glass.git package/luci-theme-glass
