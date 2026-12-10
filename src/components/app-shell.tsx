import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { Avatar, Button, ModalSheet } from "@/components/ui";
import { useApp } from "@/store/app-store";
import { colors, layout, radius, type, webCursor } from "@/lib/theme";

export function Brand({
  tone = "light",
  compact,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  const { t } = useApp();
  const dark = tone === "dark";
  return (
    <View style={styles.brand}>
      <View
        style={[
          styles.brandMark,
          { backgroundColor: dark ? colors.lime : colors.green },
        ]}>
        <Ionicons
          name="leaf"
          size={20}
          color={dark ? colors.greenDeep : colors.white}
        />
      </View>
      <View style={{ gap: 1 }}>
        <Text
          style={[
            styles.brandName,
            { color: dark ? colors.white : colors.ink },
            compact && { fontSize: 16 },
          ]}>
          Kisan Mitra Plus
        </Text>
        {!compact ? (
          <Text
            style={[
              styles.brandTag,
              { color: dark ? "rgba(255,255,255,0.62)" : colors.muted },
            ]}>
            {t("brand.tagline")}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const navItems = [
  { href: "/", key: "nav.home", icon: "home-outline" as const },
  { href: "/ask", key: "nav.ask", icon: "chatbubbles-outline" as const },
  { href: "/learn", key: "nav.learn", icon: "book-outline" as const },
  { href: "/calls", key: "nav.calls", icon: "call-outline" as const },
];

export function AppHeader() {
  const { t, lang, toggleLang, user } = useApp();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isNarrow = width < 820;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const profilePress = () => {
    router.push(user ? "/calls" : "/login");
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <View style={styles.headerTop}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Kisan Mitra Plus home"
            onPress={() => router.push("/")}
            style={webCursor()}>
            <Brand compact={isNarrow} />
          </Pressable>

          {!isNarrow ? (
            <View style={styles.navDesktop}>
              {navItems.map((item) => (
                <Pressable
                  key={item.href}
                  accessibilityRole="link"
                  onPress={() => router.push(item.href as never)}
                  style={({ pressed }) => [
                    styles.navItem,
                    isActive(item.href) && styles.navItemActive,
                    pressed && { opacity: 0.75 },
                    webCursor(),
                  ]}>
                  <Text
                    style={[
                      styles.navText,
                      isActive(item.href) && styles.navTextActive,
                    ]}>
                    {t(item.key)}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${lang === "en" ? "Hindi" : "English"}`}
              onPress={toggleLang}
              style={({ pressed }) => [
                styles.langButton,
                pressed && { opacity: 0.75 },
                webCursor(),
              ]}>
              <Ionicons
                name="language-outline"
                size={15}
                color={colors.green}
              />
              <Text style={styles.langText}>
                {lang === "en" ? "हिंदी" : "English"}
              </Text>
            </Pressable>

            {user ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("nav.profile")}
                onPress={profilePress}
                style={({ pressed }) => [
                  styles.profileChip,
                  pressed && { opacity: 0.8 },
                  webCursor(),
                ]}>
                <Avatar name={user.name} size={32} />
                {!isNarrow ? (
                  <View style={{ gap: 0 }}>
                    <Text style={styles.profileName} numberOfLines={1}>
                      {user.name.split(" ")[0]}
                    </Text>
                    <Text style={styles.profileMeta} numberOfLines={1}>
                      {user.district}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ) : (
              <Button
                label={t("nav.signIn")}
                size="sm"
                variant="secondary"
                icon="log-in-outline"
                onPress={() => router.push("/login")}
              />
            )}
          </View>
        </View>

        {isNarrow ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.navMobile}>
            {navItems.map((item) => (
              <Pressable
                key={item.href}
                accessibilityRole="link"
                onPress={() => router.push(item.href as never)}
                style={({ pressed }) => [
                  styles.navItemMobile,
                  isActive(item.href) && styles.navItemMobileActive,
                  pressed && { opacity: 0.75 },
                  webCursor(),
                ]}>
                <Ionicons
                  name={item.icon}
                  size={15}
                  color={isActive(item.href) ? colors.green : colors.muted}
                />
                <Text
                  style={[
                    styles.navTextMobile,
                    isActive(item.href) && styles.navTextMobileActive,
                  ]}>
                  {t(item.key)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

type FooterModal = "privacy" | "terms" | "help" | "delete" | "reset" | null;

export function AppFooter() {
  const { t, user, logout, deleteAccount, resetDemo, lang } = useApp();
  const [modal, setModal] = useState<FooterModal>(null);
  const { width } = useWindowDimensions();
  const isNarrow = width < 780;

  const close = () => setModal(null);

  const modalCopy: Record<
    Exclude<FooterModal, null>,
    { title: string; body: string }
  > = {
    privacy: { title: t("modal.privacyTitle"), body: t("modal.privacyBody") },
    terms: { title: t("modal.termsTitle"), body: t("modal.termsBody") },
    help: { title: t("modal.helpTitle"), body: t("modal.helpBody") },
    delete: { title: t("modal.deleteTitle"), body: t("modal.deleteBody") },
    reset: { title: t("modal.resetTitle"), body: t("modal.resetBody") },
  };

  const link = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      key={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.footerLinkButton,
        pressed && { opacity: 0.7 },
        webCursor(),
      ]}>
      <Text style={styles.footerLink}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <View style={[styles.footerTop, isNarrow && { flexDirection: "column" }]}>
          <View style={styles.footerBrandCol}>
            <Brand tone="dark" />
            <Text style={styles.footerTagline}>{t("footer.tagline")}</Text>
            <View style={styles.footerBadge}>
              <Ionicons
                name="shield-checkmark-outline"
                size={13}
                color={colors.lime}
              />
              <Text style={styles.footerBadgeText}>
                {t("footer.disclaimer")}
              </Text>
            </View>
          </View>

          <View style={styles.footerCols}>
            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>{t("footer.product")}</Text>
              {link(t("nav.ask"), () => router.push("/ask"))}
              {link(t("nav.learn"), () => router.push("/learn"))}
              {link(t("nav.calls"), () => router.push("/calls"))}
              {link(t("footer.adminPanel"), () => router.push("/admin"))}
            </View>
            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>{t("footer.support")}</Text>
              {link(t("footer.privacy"), () => setModal("privacy"))}
              {link(t("footer.terms"), () => setModal("terms"))}
              {link(t("footer.help"), () => setModal("help"))}
              {link(t("footer.resetDemo"), () => setModal("reset"))}
            </View>
            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>{t("nav.profile")}</Text>
              {user
                ? link(t("footer.deleteAccount"), () => setModal("delete"))
                : link(t("nav.signIn"), () => router.push("/login"))}
              {user ? link(t("footer.logOut"), logout) : null}
              <Text style={styles.footerContact}>{t("footer.contact")}</Text>
            </View>
          </View>
        </View>

        <View style={styles.footerBottom}>
          <Text style={styles.footerFine}>{t("footer.rights")}</Text>
          <Text style={styles.footerFine}>{t("footer.madeFor")}</Text>
        </View>
      </View>

      <ModalSheet
        visible={modal !== null}
        onClose={close}
        title={modal ? modalCopy[modal].title : ""}
        maxWidth={520}>
        <Text style={styles.modalBody}>{modal ? modalCopy[modal].body : ""}</Text>
        {modal === "delete" ? (
          <View style={styles.modalActions}>
            <Button
              label={t("modal.keep")}
              variant="secondary"
              onPress={close}
            />
            <Button
              label={t("modal.deleteConfirm")}
              variant="danger"
              icon="trash-outline"
              onPress={() => {
                deleteAccount();
                close();
              }}
            />
          </View>
        ) : modal === "reset" ? (
          <View style={styles.modalActions}>
            <Button
              label={t("common.cancel")}
              variant="secondary"
              onPress={close}
            />
            <Button
              label={t("modal.resetConfirm")}
              icon="refresh-outline"
              onPress={() => {
                resetDemo();
                close();
              }}
            />
          </View>
        ) : (
          <Button
            label={t("common.close")}
            variant="secondary"
            onPress={close}
            fullWidth
          />
        )}
      </ModalSheet>

      <Text style={styles.hiddenLang} accessibilityElementsHidden>
        {lang}
      </Text>
    </View>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.shell}>
      <AppHeader />
      <ScrollView
        style={styles.shellScroll}
        contentContainerStyle={styles.shellContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.pageInner}>{children}</View>
        <AppFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  brandTag: {
    fontSize: 10.5,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  header: {
    backgroundColor: "rgba(255,255,255,0.94)",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    zIndex: 20,
  },
  headerInner: {
    width: "100%",
    maxWidth: layout.maxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.pad,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 8,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  navDesktop: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  navItem: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  navItemActive: {
    backgroundColor: colors.greenSoft,
  },
  navText: {
    fontSize: 13.5,
    fontWeight: "600",
    color: colors.inkSoft,
  },
  navTextActive: {
    color: colors.green,
    fontWeight: "800",
  },
  navMobile: {
    gap: 6,
    paddingVertical: 2,
  },
  navItemMobile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
  },
  navItemMobileActive: {
    backgroundColor: colors.greenSoft,
    borderColor: "#bbf7d0",
  },
  navTextMobile: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.inkSoft,
  },
  navTextMobileActive: {
    color: colors.green,
    fontWeight: "800",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  langButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#d4e7d8",
    backgroundColor: colors.greenSoft,
  },
  langText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.green,
  },
  profileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 3,
    paddingRight: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  profileName: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
    maxWidth: 76,
  },
  profileMeta: {
    fontSize: 10,
    color: colors.muted,
  },
  shell: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  shellScroll: {
    flex: 1,
  },
  shellContent: {
    flexGrow: 1,
  },
  pageInner: {
    width: "100%",
    maxWidth: layout.maxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.pad,
    paddingTop: 26,
    paddingBottom: 40,
  },
  footer: {
    backgroundColor: colors.greenDeep,
    marginTop: 20,
  },
  footerInner: {
    width: "100%",
    maxWidth: layout.maxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.pad,
    paddingTop: 38,
    paddingBottom: 22,
    gap: 30,
  },
  footerTop: {
    flexDirection: "row",
    gap: 40,
    justifyContent: "space-between",
  },
  footerBrandCol: {
    flex: 1,
    maxWidth: 380,
    gap: 14,
  },
  footerTagline: {
    fontSize: 13.5,
    lineHeight: 21,
    color: "rgba(255,255,255,0.68)",
  },
  footerBadge: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    backgroundColor: "rgba(190,242,100,0.08)",
    borderRadius: radius.sm,
    padding: 10,
  },
  footerBadgeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: "rgba(255,255,255,0.6)",
  },
  footerCols: {
    flexDirection: "row",
    gap: 34,
    flexWrap: "wrap",
  },
  footerCol: {
    gap: 9,
    minWidth: 120,
  },
  footerHeading: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.42)",
    marginBottom: 2,
  },
  footerLinkButton: {
    alignSelf: "flex-start",
  },
  footerLink: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },
  footerContact: {
    fontSize: 11.5,
    color: "rgba(255,255,255,0.45)",
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
    paddingTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
  },
  footerFine: {
    fontSize: 11,
    color: "rgba(255,255,255,0.42)",
  },
  modalBody: {
    ...type.body,
    fontSize: 14,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 6,
  },
  hiddenLang: {
    height: 0,
    opacity: 0,
    fontSize: 12,
  },
});
