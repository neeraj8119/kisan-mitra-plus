import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { PageShell } from "@/components/app-shell";
import { Button, Card } from "@/components/ui";
import { useApp } from "@/store/app-store";
import { colors } from "@/lib/theme";

export default function NotFoundScreen() {
  const { t } = useApp();
  return (
    <PageShell>
      <Card style={styles.card}>
        <View style={styles.icon}>
          <Ionicons name="compass-outline" size={30} color={colors.green} />
        </View>
        <Text style={styles.title}>{t("notFound.title")}</Text>
        <Text style={styles.body}>{t("notFound.body")}</Text>
        <Button
          label={t("notFound.cta")}
          icon="arrow-back"
          onPress={() => router.replace("/")}
        />
      </Card>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  card: {
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
    alignItems: "center",
    gap: 10,
    paddingVertical: 44,
  },
  icon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
  body: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 6,
  },
});
