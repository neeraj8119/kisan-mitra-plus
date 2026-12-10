import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BookingShell } from "@/components/booking";
import { Button, TextField } from "@/components/ui";
import { useApp } from "@/store/app-store";
import { colors, radius, webCursor } from "@/lib/theme";

export default function AskDetailsScreen() {
  const { t, draft, updateDraft } = useApp();
  const [error, setError] = useState<string | null>(null);
  const photos = draft.photos;

  const addPhoto = () => {
    if (photos < 3) updateDraft({ photos: photos + 1 });
  };

  const removePhoto = () => {
    if (photos > 0) updateDraft({ photos: photos - 1 });
  };

  const next = () => {
    if (draft.note.trim().length < 5) {
      setError(t("ask.noteRequired"));
      return;
    }
    setError(null);
    router.push("/ask/slot");
  };

  return (
    <BookingShell
      step={3}
      title={t("ask.stepDetailsTitle")}
      subtitle={t("ask.stepDetailsSub")}
      backHref="/ask/problem"
    >
      <View style={styles.card}>
        <View style={styles.photoHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>{t("ask.addPhotos")}</Text>
            <Text style={styles.photoHint}>{t("ask.photoHint")}</Text>
          </View>
          <Text style={styles.photoCount}>{photos}/3</Text>
        </View>

        <View style={styles.photoRow}>
          {[0, 1, 2].map((index) => {
            const filled = index < photos;
            const isNext = index === photos;
            if (!filled && !isNext) {
              return (
                <View key={index} style={styles.photoSlotDisabled}>
                  <Ionicons
                    name="image-outline"
                    size={17}
                    color={colors.lineStrong}
                  />
                </View>
              );
            }
            if (filled) {
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  accessibilityLabel={`${t("ask.removePhoto")} ${index + 1}`}
                  onPress={removePhoto}
                  style={({ pressed }) => [
                    styles.photoFilled,
                    pressed && { opacity: 0.8 },
                    webCursor(),
                  ]}>
                  <Ionicons name="leaf" size={22} color={colors.green} />
                  <Text style={styles.photoFilledText}>
                    {t("ask.photo", { n: index + 1 })}
                  </Text>
                  <View style={styles.photoRemove}>
                    <Ionicons name="close" size={11} color={colors.white} />
                  </View>
                </Pressable>
              );
            }
            return (
              <Pressable
                key={index}
                accessibilityRole="button"
                accessibilityLabel={t("ask.addPhoto")}
                onPress={addPhoto}
                style={({ pressed }) => [
                  styles.photoAdd,
                  pressed && { opacity: 0.8 },
                  webCursor(),
                ]}>
                <Ionicons name="camera-outline" size={20} color={colors.green} />
                <Text style={styles.photoAddText}>{t("ask.addPhoto")}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.demoNote}>
          {t("home.sample")} · {t("ask.photoHint")}
        </Text>
      </View>

      <View style={styles.rowFields}>
        <TextField
          label={t("ask.sownOn")}
          value={draft.sownOn}
          onChangeText={(value) => updateDraft({ sownOn: value })}
          placeholder={t("ask.sownPlaceholder")}
          maxLength={10}
          style={{ flex: 1, minWidth: 150 }}
        />
        <TextField
          label={t("ask.area")}
          value={draft.areaBigha}
          onChangeText={(value) =>
            updateDraft({ areaBigha: value.replace(/[^0-9.]/g, "") })
          }
          placeholder={t("ask.areaPlaceholder")}
          keyboardType="numeric"
          maxLength={4}
          style={{ flex: 1, minWidth: 150 }}
        />
      </View>

      <TextField
        label={t("ask.describe")}
        value={draft.note}
        onChangeText={(value) => {
          updateDraft({ note: value });
          if (error && value.trim().length >= 5) setError(null);
        }}
        placeholder={t("ask.describePlaceholder")}
        multiline
        maxLength={400}
        error={error}
      />

      <View style={styles.footer}>
        <Button
          label={t("ask.continue")}
          iconRight="arrow-forward"
          onPress={next}
        />
        <Text style={styles.footerHint}>{t("ask.stepDetailsSub")}</Text>
      </View>
    </BookingShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 18,
    gap: 14,
    marginBottom: 14,
  },
  photoHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.inkSoft,
  },
  photoHint: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  photoCount: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.green,
  },
  photoRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  photoSlotDisabled: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  photoFilled: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.amberLight,
    backgroundColor: colors.limeSoft,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  photoFilledText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: colors.green,
  },
  photoRemove: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.greenDark,
    alignItems: "center",
    justifyContent: "center",
  },
  photoAdd: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.green,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  photoAddText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.green,
  },
  demoNote: {
    fontSize: 10.5,
    color: colors.muted,
  },
  rowFields: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 14,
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
