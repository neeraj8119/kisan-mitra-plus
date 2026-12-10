import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { Brand, PageShell } from "@/components/app-shell";
import { Button, TextField } from "@/components/ui";
import { demoUser } from "@/data/seed";
import { useApp } from "@/store/app-store";
import { cardShadow, colors, radius, webCursor } from "@/lib/theme";

export default function LoginScreen() {
  const { t, login, notify } = useApp();
  const { width } = useWindowDimensions();
  const stacked = width < 860;

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  const digits = phone.replace(/\D/g, "");

  const sendOtp = () => {
    if (digits.length !== 10) {
      setError(t("login.invalidPhone"));
      return;
    }
    setError(null);
    setOtp("");
    setStep("otp");
  };

  const verify = () => {
    if (otp.replace(/\D/g, "").length !== 4) {
      setError(t("login.invalidOtp"));
      return;
    }
    setError(null);
    const nextUser = login(digits, name);
    notify(t("login.welcome", { name: nextUser.name.split(" ")[0] }));
    router.replace("/");
  };

  const useDemo = () => {
    setPhone(demoUser.phone.replace(/\D/g, "").slice(-10));
    setName(demoUser.name);
    setOtp("1234");
    setStep("otp");
    setError(null);
  };

  return (
    <PageShell>
      <View
        style={[
          styles.shell,
          stacked && { flexDirection: "column" },
        ]}>
        <LinearGradient
          colors={[colors.greenDeep, colors.greenDark, "#1f5c35"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.panel, stacked && styles.panelStacked]}>
          <Brand tone="dark" />
          <View style={styles.panelCopy}>
            <Text style={styles.panelTitle}>{t("login.panelTitle")}</Text>
            <Text style={styles.panelBody}>{t("login.panelBody")}</Text>
          </View>
          <View style={styles.bullets}>
            {[t("login.bullet1"), t("login.bullet2"), t("login.bullet3")].map(
              (line) => (
                <View key={line} style={styles.bullet}>
                  <View style={styles.bulletIcon}>
                    <Ionicons
                      name="checkmark"
                      size={12}
                      color={colors.greenDeep}
                    />
                  </View>
                  <Text style={styles.bulletText}>{line}</Text>
                </View>
              ),
            )}
          </View>
          <View style={styles.demoAccount}>
            <Ionicons name="person-circle-outline" size={18} color={colors.lime} />
            <View style={{ flex: 1 }}>
              <Text style={styles.demoAccountLabel}>
                {t("login.demoAccount")}
              </Text>
              <Text style={styles.demoAccountName}>
                {demoUser.name} · {demoUser.district}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={useDemo}
              style={({ pressed }) => [
                styles.demoButton,
                pressed && { opacity: 0.8 },
                webCursor(),
              ]}>
              <Text style={styles.demoButtonText}>{t("login.useDemo")}</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <View style={styles.formCol}>
          <View style={styles.formHead}>
            <Text style={styles.formTitle}>
              {step === "phone" ? t("login.title") : t("login.otpTitle")}
            </Text>
            <Text style={styles.formSub}>
              {step === "phone"
                ? t("login.subtitle")
                : t("login.otpSub", { phone: `+91 ${digits}` })}
            </Text>
          </View>

          {step === "phone" ? (
            <>
              <View style={styles.phoneRow}>
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <TextField
                  label={t("login.phone")}
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value.replace(/\D/g, "").slice(0, 10));
                    if (error) setError(null);
                  }}
                  placeholder={t("login.phonePlaceholder")}
                  keyboardType="phone-pad"
                  maxLength={10}
                  icon="call-outline"
                  error={error}
                  style={{ flex: 1 }}
                />
              </View>

              <TextField
                label={t("login.name")}
                value={name}
                onChangeText={setName}
                placeholder={t("login.namePlaceholder")}
                icon="person-outline"
                maxLength={40}
              />

              <View style={styles.demoHint}>
                <Ionicons
                  name="information-circle-outline"
                  size={15}
                  color={colors.amber}
                />
                <Text style={styles.demoHintText}>{t("login.demoHint")}</Text>
              </View>

              <Button
                label={t("login.sendOtp")}
                iconRight="arrow-forward"
                size="lg"
                onPress={sendOtp}
                fullWidth
              />
            </>
          ) : (
            <>
              <View style={styles.otpBox}>
                <TextField
                  label={t("login.otpLabel")}
                  value={otp}
                  onChangeText={(value) => {
                    setOtp(value.replace(/\D/g, "").slice(0, 4));
                    if (error) setError(null);
                  }}
                  placeholder={t("login.otpPlaceholder")}
                  keyboardType="number-pad"
                  maxLength={4}
                  error={error}
                />
                <View style={styles.demoHint}>
                  <Ionicons
                    name="keypad-outline"
                    size={15}
                    color={colors.amber}
                  />
                  <Text style={styles.demoHintText}>{t("login.demoHint")}</Text>
                </View>
              </View>

              <Button
                label={t("login.verify")}
                icon="checkmark-circle-outline"
                size="lg"
                onPress={verify}
                fullWidth
              />

              <View style={styles.otpActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setStep("phone");
                    setOtp("");
                    setError(null);
                  }}
                  style={({ pressed }) => [
                    styles.linkButton,
                    pressed && { opacity: 0.7 },
                    webCursor(),
                  ]}>
                  <Ionicons
                    name="arrow-back"
                    size={13}
                    color={colors.green}
                  />
                  <Text style={styles.linkText}>{t("login.changeNumber")}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setOtp("");
                    notify(t("login.resend"));
                  }}
                  style={({ pressed }) => [
                    styles.linkButton,
                    pressed && { opacity: 0.7 },
                    webCursor(),
                  ]}>
                  <Text style={styles.linkText}>{t("login.resend")}</Text>
                </Pressable>
              </View>
            </>
          )}

          <Pressable
            accessibilityRole="link"
            onPress={() => router.replace("/")}
            style={({ pressed }) => [
              styles.skip,
              pressed && { opacity: 0.7 },
              webCursor(),
            ]}>
            <Text style={styles.skipText}>{t("login.skip")}</Text>
          </Pressable>
        </View>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  shell: {
    flexDirection: "row",
    alignItems: "stretch",
    maxWidth: 940,
    width: "100%",
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    ...cardShadow,
  },
  panel: {
    width: "44%",
    minWidth: 300,
    padding: 28,
    gap: 22,
  },
  panelStacked: {
    width: "100%",
    minWidth: 0,
  },
  panelCopy: {
    gap: 8,
  },
  panelTitle: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.white,
  },
  panelBody: {
    fontSize: 12.5,
    lineHeight: 19,
    color: "rgba(255,255,255,0.68)",
  },
  bullets: {
    gap: 9,
  },
  bullet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bulletIcon: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.82)",
  },
  demoAccount: {
    marginTop: "auto",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 9,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: radius.md,
    padding: 11,
  },
  demoAccountLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.5)",
  },
  demoAccountName: {
    fontSize: 11.5,
    fontWeight: "700",
    color: colors.white,
  },
  demoButton: {
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  demoButtonText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: colors.greenDeep,
  },
  formCol: {
    flex: 1,
    padding: 30,
    gap: 16,
    justifyContent: "center",
  },
  formHead: {
    gap: 6,
    marginBottom: 2,
  },
  formTitle: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.ink,
  },
  formSub: {
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.muted,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  countryCode: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: "#d4e7d8",
    alignItems: "center",
    justifyContent: "center",
  },
  countryCodeText: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.green,
  },
  demoHint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: colors.amberLight,
    borderRadius: radius.sm,
    padding: 10,
  },
  demoHintText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: "#92400e",
    fontWeight: "600",
  },
  otpBox: {
    gap: 12,
  },
  otpActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  linkText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: colors.green,
  },
  skip: {
    alignSelf: "center",
    marginTop: 6,
  },
  skipText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: colors.muted,
  },
});
