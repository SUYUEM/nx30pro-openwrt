# Backported from OpenWrt 23.05.
# Copyright (C) 2020-2021 Jo-Philipp Wich <jo@mein.io>
# Licensed under GPL-2.0.

include $(TOPDIR)/rules.mk

PKG_NAME:=ucode
PKG_RELEASE:=3
PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/jow-/ucode.git
PKG_SOURCE_DATE:=2024-07-11
PKG_SOURCE_VERSION:=1a8a0bcf725520820802ad433db22d8f64fbed6c
PKG_MIRROR_HASH:=ccacb0efe909248230fb0953433a74a2251ac0069d25a731b128e0ee8d6afeb3
PKG_LICENSE:=ISC
PKG_LICENSE_FILES:=LICENSE
PKG_ABI_VERSION:=20230711

include $(INCLUDE_DIR)/package.mk
include $(INCLUDE_DIR)/cmake.mk

CMAKE_OPTIONS += \
	-DSOVERSION=$(PKG_ABI_VERSION) \
	-DDEBUG_SUPPORT=OFF \
	-DMATH_SUPPORT=OFF \
	-DNL80211_SUPPORT=OFF \
	-DRESOLV_SUPPORT=OFF \
	-DRTNL_SUPPORT=OFF \
	-DSTRUCT_SUPPORT=OFF \
	-DULOOP_SUPPORT=OFF \
	-DLOG_SUPPORT=OFF \
	-DSOCKET_SUPPORT=OFF \
	-DZLIB_SUPPORT=OFF

define Package/ucode/default
  SECTION:=lang
  CATEGORY:=Languages
  SUBMENU:=ucode
  TITLE:=Tiny scripting and templating language
endef

define Package/ucode
  $(Package/ucode/default)
  DEPENDS:=+libucode
endef

define Package/libucode
  SECTION:=libs
  CATEGORY:=Libraries
  TITLE:=ucode shared runtime library
  ABI_VERSION:=$(PKG_ABI_VERSION)
  DEPENDS:=+libjson-c
endef

define Package/ucode/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/bin/ucode $(1)/usr/bin/
endef

define Package/libucode/install
	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/libucode.so.* $(1)/usr/lib/
endef

define UcodeModule
  CMAKE_OPTIONS += -D$(2)=$(if $(CONFIG_PACKAGE_ucode-mod-$(1)),ON,OFF)
  PKG_CONFIG_DEPENDS += CONFIG_PACKAGE_ucode-mod-$(1)

  define Package/ucode-mod-$(1)
    $(Package/ucode/default)
    TITLE+= ($(1) module)
    DEPENDS:=+ucode $(3)
  endef

  define Package/ucode-mod-$(1)/install
	$(INSTALL_DIR) $$(1)/usr/lib/ucode
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/lib/ucode/$(1).so $$(1)/usr/lib/ucode/
  endef
endef

$(eval $(call UcodeModule,fs,FS_SUPPORT,))
$(eval $(call UcodeModule,ubus,UBUS_SUPPORT,+libubus +libubox +libblobmsg-json))
$(eval $(call UcodeModule,uci,UCI_SUPPORT,+libuci))

$(eval $(call BuildPackage,ucode))
$(eval $(call BuildPackage,libucode))
$(eval $(call BuildPackage,ucode-mod-fs))
$(eval $(call BuildPackage,ucode-mod-ubus))
$(eval $(call BuildPackage,ucode-mod-uci))
