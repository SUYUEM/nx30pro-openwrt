include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-maofan
PKG_VERSION:=1.0.0
PKG_RELEASE:=2
PKG_LICENSE:=Apache-2.0
PKG_LICENSE_FILES:=LICENSE
PKGARCH:=all

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-maofan
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=MaoFan home network dashboard
  DEPENDS:=+luci-base +maofan-data
endef

define Build/Prepare
	$(INSTALL_DIR) $(PKG_BUILD_DIR)
	$(CP) ./LICENSE $(PKG_BUILD_DIR)/
endef

define Build/Compile
endef

define Package/luci-app-maofan/install
	$(CP) ./root/. $(1)/
	$(INSTALL_DIR) $(1)/www
	$(CP) ./htdocs/. $(1)/www/
	$(INSTALL_DIR) $(1)/usr/share/luci-app-maofan
	$(INSTALL_DATA) ./LICENSE ./NOTICE $(1)/usr/share/luci-app-maofan/
endef

define Package/luci-app-maofan/postinst
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
/etc/init.d/rpcd reload >/dev/null 2>&1 || true
endef

$(eval $(call BuildPackage,luci-app-maofan))
