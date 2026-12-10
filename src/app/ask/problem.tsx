import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BookingShell } from "@/components/booking";
import { Button } from "@/components/ui";
import { getCrop, problems } from "@/data/seed";
import { useApp } from "@/store/app-store";
import { colors, radius, webCursor } from "@/lib/theme";

export default function AskProblemScreen() {
  const { t, pick, draft, updateDraft } = useApp();
  const [selected, setSelected] = useState<string | undefined>(
    draft.problemId,
  );
  const crop = getCrop(draft.cropId);

  const choose = (problemId: string) => {
    setSelected(problemId);
    updateDraft({ problemId });
  };

  const canContinue = !!selected && !!draft.cropId;

  return (
    <BookingShell
      step={2}
      title={t("ask.stepProblemTitle")}
      subtitle={t("ask.stepProblemSub")}
      backHref="/ask"
    >
      <View style={styles.cropStrip}>
        <View style={styles.cropEmojiWrap}>
          <Text style={styles.cropEmoji}>{crop?.emoji ?? "🌱"}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cropLabel}>{t("ask.selectedCrop")}</Text>
          <Text style={styles.cropName}>
            {crop
              ? pick(crop.name_en, crop.name_hi)
              : pick("No crop selected", "कोई फसल नहीं चुनी")}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/ask")}
          style={({ pressed }) => [
            styles.change,
            pressed && { opacity: 0.7 },
            webCursor(),
          ]}>
          <Text style={styles.changeText}>{t("ask.stepCrop")}</Text>
          <Ionicons name="pencil-outline" size={12} color={colors.green} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {problems.map((problem) => {
          const active = selected === problem.id;
          return (
            <Pressable
              key={problem.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={pick(problem.title_en, problem.title_hi)}
              onPress={() => choose(problem.id)}
              style={({ pressed }) => [
                styles.tile,
                active && styles.tileActive,
                pressed && { opacity: 0.9 },
                webCursor(),
              ]}>
              <View
                style={[styles.icon, { backgroundColor: problem.tint }]}>
                <Text style={styles.emoji}>{problem.emoji}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.title}>
                  {pick(problem.title_en, problem.title_hi)}
                </Text>
                <Text style={styles.desc}>
                  {pick(problem.description_en, problem.description_hi)}
                </Text>
              </View>
              <View style={[styles.radio, active && styles.radioActive]}>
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
          disabled={!canContinue}
          onPress={() => router.push("/ask/details")}
        />
        <Text style={styles.footerHint}>{t("ask.stepProblemSub")}</Text>
      </View>
    </BookingShell>
  );
}

const styles = StyleSheet.create({
  cropStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 14,
  },
  cropEmojiWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cropEmoji: {
    fontSize: 20,
  },
  cropLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: colors.muted,
  },
  cropName: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.ink,
  },
  change: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.greenSoft,
  },
  changeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.green,
  },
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
    padding: 15,
  },
  tileActive: {
    borderColor: colors.green,
    backgroundColor: colors.greenSoft,
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 21,
  },
  title: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.ink,
  },
  desc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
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
