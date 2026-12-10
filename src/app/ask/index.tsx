import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BookingShell } from "@/components/booking";
import { Button } from "@/components/ui";
import { crops } from "@/data/seed";
import { useApp } from "@/store/app-store";
import { colors, radius, webCursor } from "@/lib/theme";

export default function AskCropScreen() {
  const { t, pick, draft, updateDraft } = useApp();
  const [selected, setSelected] = useState<string | undefined>(draft.cropId);

  const choose = (cropId: string) => {
    setSelected(cropId);
    updateDraft({ cropId });
  };

  return (
    <BookingShell
      step={1}
      title={t("ask.stepCropTitle")}
      subtitle={t("ask.stepCropSub")}
    >
      <View style={styles.grid}>
        {crops.map((crop) => {
          const active = selected === crop.id;
          return (
            <Pressable
              key={crop.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={pick(crop.name_en, crop.name_hi)}
              onPress={() => choose(crop.id)}
              style={({ pressed }) => [
                styles.tile,
                active && styles.tileActive,
                pressed && { opacity: 0.9 },
                webCursor(),
              ]}>
              <View
                style={[
                  styles.emojiWrap,
                  active && styles.emojiWrapActive,
                ]}>
                <Text style={styles.emoji}>{crop.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {pick(crop.name_en, crop.name_hi)}
                </Text>
                <Text style={styles.season}>
                  {pick(crop.season_en, crop.season_hi)} ·{" "}
                  {pick(crop.name_en, crop.name_hi)}
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  active && styles.radioActive,
                ]}>
                {active ? (
                  <Ionicons name="checkmark" size={14} color={colors.white} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Button
          label={t("ask.continue")}
          iconRight="arrow-forward"
          disabled={!selected}
          onPress={() => router.push("/ask/problem")}
        />
        <Text style={styles.footerHint}>{t("ask.stepCropSub")}</Text>
      </View>
    </BookingShell>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  tile: {
    flexGrow: 1,
    flexBasis: "46%",
    minWidth: 140,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
  },
  tileActive: {
    borderColor: colors.green,
    backgroundColor: colors.greenSoft,
  },
  emojiWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.bgAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiWrapActive: {
    backgroundColor: colors.surface,
  },
  emoji: {
    fontSize: 22,
  },
  name: {
    fontSize: 14.5,
    fontWeight: "800",
    color: colors.ink,
  },
  season: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  footerHint: {
    flex: 1,
    minWidth: 180,
    fontSize: 11.5,
    color: colors.muted,
  },
});
