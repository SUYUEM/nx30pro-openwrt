include $(TOPDIR)/rules.mk

PKG_NAME:=honk
PKG_VERSION:=0.1.0_beta7
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0-only
PKG_LICENSE_FILES:=LICENSE
# Use the stockalloc (system allocator) release for 256 MiB routers so RSS stays
# bounded while keeping native_api, Clash API and embedded doona / doona-lite.
HONK_ASSET:=honk-core-v0.1.0-beta.7-aarch64-unknown-linux-musl-stock-full
PKG_SOURCE:=$(HONK_ASSET).tar.gz
PKG_SOURCE_URL:=https://github.com/daeuniverse/honk/releases/download/v0.1.0-beta.7
PKG_HASH:=56edb7a721a843e5f447fbfaaa7c119526bcb247fc982b59d8d3033b1a8b3f03
PKG_BUILD_DIR:=$(BUILD_DIR)/$(HONK_ASSET)
RSTRIP:=:

include $(INCLUDE_DIR)/package.mk

define Package/honk
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Web Servers/Proxies
  TITLE:=Honk eBPF transparent proxy (stockalloc with embedded UI)
  URL:=https://github.com/daeuniverse/honk
  DEPENDS:=@TARGET_mediatek_filogic +libstdcpp +kmod-veth +kmod-sched-core +kmod-sched-bpf \
           +kmod-nft-core +kmod-nft-queue +kmod-nfnetlink-queue +kmod-nf-conntrack
endef

define Build/Compile
endef

define Package/honk/conffiles
/etc/config/honk
/etc/honk/config.dae
endef

define Package/honk/preinst
#!/bin/sh
[ -z "$${IPKG_INSTROOT}" ] || exit 0
enabled="$$(uci -q get honk.config.enabled)"
[ -z "$$enabled" ] || echo "$$enabled" > /tmp/honk-autostart
exit 0
endef

define Package/honk/postinst
#!/bin/sh
[ -z "$${IPKG_INSTROOT}" ] || exit 0
case "$$(uci -q get honk.config.enabled)" in
1|on|true|yes|enabled) /etc/init.d/honk restart ;;
esac
exit 0
endef

define Package/honk/install
	$(INSTALL_DIR) $(1)/usr/bin $(1)/usr/share/licenses/honk
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/honk-core $(1)/usr/bin/honk-core
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/LICENSE $(1)/usr/share/licenses/honk/LICENSE
	$(INSTALL_DIR) $(1)/etc/init.d $(1)/etc/config $(1)/etc/honk $(1)/etc/uci-defaults
	$(INSTALL_BIN) ./files/honk.init $(1)/etc/init.d/honk
	$(INSTALL_CONF) ./files/honk.config $(1)/etc/config/honk
	$(INSTALL_CONF) ./files/config.dae $(1)/etc/honk/config.dae
	$(INSTALL_BIN) ./files/honk.uci-defaults $(1)/etc/uci-defaults/90-honk-autostart
	$(INSTALL_DIR) $(1)/usr/share/honk $(1)/lib/upgrade/keep.d
	$(LN) ../v2ray/geoip.dat $(1)/usr/share/honk/geoip.dat
	$(LN) ../v2ray/geosite.dat $(1)/usr/share/honk/geosite.dat
	printf '%s\n' '/etc/honk/data/' > $(1)/lib/upgrade/keep.d/honk
endef

$(eval $(call BuildPackage,honk))
