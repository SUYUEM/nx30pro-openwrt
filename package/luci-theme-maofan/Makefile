include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-maofan
PKG_VERSION:=1.0.0
PKG_RELEASE:=2
PKG_LICENSE:=Apache-2.0
PKG_LICENSE_FILES:=LICENSE
PKGARCH:=all

include $(INCLUDE_DIR)/package.mk

define Package/luci-theme-maofan
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=4. Themes
  TITLE:=MaoFan theme for Lua LuCI
  URL:=https://github.com/SUYUEM/luci-theme-maofan
  DEPENDS:=+luci-base +luci-theme-bootstrap
endef

define Build/Prepare
	$(INSTALL_DIR) $(PKG_BUILD_DIR)
	$(CP) ./LICENSE $(PKG_BUILD_DIR)/
endef

define Build/Compile
endef

define Package/luci-theme-maofan/install
	$(INSTALL_DIR) $(1)/usr/lib/lua/luci/view/themes/maofan
	$(CP) ./luasrc/view/themes/maofan/. $(1)/usr/lib/lua/luci/view/themes/maofan/
	$(INSTALL_DIR) $(1)/www/luci-static/maofan
	$(CP) ./htdocs/luci-static/maofan/. $(1)/www/luci-static/maofan/
	$(INSTALL_DIR) $(1)/etc/uci-defaults
	$(INSTALL_BIN) ./root/etc/uci-defaults/60-luci-theme-maofan $(1)/etc/uci-defaults/
	$(INSTALL_DIR) $(1)/usr/share/luci-theme-maofan
	$(INSTALL_DATA) ./LICENSE ./NOTICE $(1)/usr/share/luci-theme-maofan/
endef

define Package/luci-theme-maofan/postrm
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
[ "$$1" = upgrade ] && exit 0

uci -q delete luci.themes.Maofan
if [ "$$(uci -q get luci.main.mediaurlbase)" = /luci-static/maofan ]; then
	uci -q set luci.main.mediaurlbase=/luci-static/bootstrap
fi
uci -q commit luci
endef

$(eval $(call BuildPackage,luci-theme-maofan))
