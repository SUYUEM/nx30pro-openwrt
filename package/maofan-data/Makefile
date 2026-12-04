include $(TOPDIR)/rules.mk

PKG_NAME:=maofan-data
PKG_VERSION:=1.0.0
PKG_RELEASE:=2
PKG_LICENSE:=Apache-2.0
PKG_LICENSE_FILES:=LICENSE

include $(INCLUDE_DIR)/package.mk

define Package/maofan-data
  SECTION:=luci
  CATEGORY:=LuCI
  TITLE:=MaoFan telemetry collector and RPC backend
  DEPENDS:=+ucode +ucode-mod-fs +ucode-mod-ubus +ucode-mod-uci +rpcd +rpcd-mod-iwinfo +curl +ca-bundle
endef

define Build/Prepare
	$(INSTALL_DIR) $(PKG_BUILD_DIR)
	$(CP) ./LICENSE ./src/maofan-stun.c $(PKG_BUILD_DIR)/
endef

define Build/Compile
	$(TARGET_CC) $(TARGET_CPPFLAGS) $(TARGET_CFLAGS) $(TARGET_LDFLAGS) \
		-o $(PKG_BUILD_DIR)/maofan-stun $(PKG_BUILD_DIR)/maofan-stun.c
endef

define Package/maofan-data/install
	$(INSTALL_DIR) $(1)/etc/config $(1)/etc/init.d $(1)/usr/libexec/rpcd $(1)/usr/share/maofan
	$(INSTALL_CONF) ./root/etc/config/maofan $(1)/etc/config/
	$(INSTALL_BIN) ./root/etc/init.d/maofan-collector $(1)/etc/init.d/
	$(INSTALL_BIN) ./root/usr/libexec/maofan-run $(PKG_BUILD_DIR)/maofan-stun $(1)/usr/libexec/
	$(INSTALL_BIN) ./root/usr/libexec/rpcd/maofan $(1)/usr/libexec/rpcd/
	$(INSTALL_DATA) ./root/usr/share/maofan/*.uc ./LICENSE ./NOTICE $(1)/usr/share/maofan/
endef

define Package/maofan-data/conffiles
/etc/config/maofan
endef

define Package/maofan-data/postinst
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
/etc/init.d/rpcd reload >/dev/null 2>&1 || true
endef

define Package/maofan-data/postrm
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
[ "$$1" = upgrade ] && exit 0
rm -f /tmp/maofan-history.json /tmp/maofan-history.json.new
endef

$(eval $(call BuildPackage,maofan-data))
