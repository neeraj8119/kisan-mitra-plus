import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { BookingShell } from "@/components/booking";
import { Avatar, Button, Card, Tag } from "@/components/ui";
import { getCrop, getProblem, matchExpert, slotTimes } from "@/data/seed";
import type { DaySlot } from "@/data/types";
import { useApp } from "@/store/app-store";
import { colors, radius } from "@/lib/theme";

export default function AskSlotScreen() {
  const {
    t,
    pick,
    lang,
    user,
    draft,
    updateDraft,
    confirmBooking,
    notify,
  } = useApp();
  const expert = matchExpert(draft.cropId, draft.problemId);
  const crop = getCrop(draft.cropId);
  const problem = getProblem(draft.problemId);

  const day = draft.slot?.day ?? "today";
  const times = slotTimes[day];

  const setDay = (nextDay: "today" | "tomorrow") => {
    updateDraft({
      slot: { day: nextDay, time: slotTimes[nextDay][0] },
    });
  };

  const setTime = (time: string) => {
    updateDraft({ slot: { day, time } });
  };

  const confirm = () => {
    if (!user) {
      notify(t("toast.notLoggedIn"));
      router.push("/login");
      return;
    }
    if (!draft.cropId || !draft.problemId) {
      router.push("/ask");
      return;
    }
    const chosen: DaySlot =
      draft.slot ?? { day: "today", time: slotTimes.today[0] };
    if (!draft.slot) updateDraft({ slot: chosen });
    const booking = confirmBooking(chosen);
    if (!booking) {
      notify(t("toast.notLoggedIn"));
      router.push("/login");
      return;
    }
    notify(t("toast.booked"));
    router.replace(`/ask/booked?id=${booking.id}`);
  };

  return (
    <BookingShell
      step={4}
      title={t("ask.stepTimeTitle")}
      subtitle={t("ask.stepTimeSub")}
      backHref="/ask/details"
    >
      <Card style={styles.expertCard}>
        <View style={styles.expertTop}>
          <Avatar name={expert.name} size={50} tint={expert.tint} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.expertName}>{expert.name}</Text>
            <Text style={styles.expertTitle}>
              {pick(expert.title_en, expert.title_hi)}
            </Text>
            <View style={styles.expertMetaRow}>
              <Ionicons name="star" size={11} color={colors.amber} />
              <Text style={styles.expertMeta}>
                {t("ask.rating", { r: expert.rating.toFixed(1) })}
              </Text>
              <View style={styles.dot} />
              <Text style={styles.expertMeta}>
                {t("ask.experience", { n: expert.experienceYears })}
              </Text>
              <View style={styles.dot} />
              <Text style={styles.expertMeta}>
                {expert.languages.map((code) => (code === "hi" ? "हिंदी" : "English")).join(" · ")}
              </Text>
            </View>
          </View>
          <Tag
            label={t("ask.autoMatched")}
            icon="sparkles-outline"
            bg={colors.greenSoft}
            color={colors.green}
          />
        </View>

        <View style={styles.expertContext}>
          <View style={styles.contextItem}>
            <Text style={styles.contextLabel}>{t("ask.selectedCrop")}</Text>
            <Text style={styles.contextValue}>
              {crop ? `${crop.emoji} ${pick(crop.name_en, crop.name_hi)}` : "—"}
            </Text>
          </View>
          <View style={styles.contextDivider} />
          <View style={styles.contextItem}>
            <Text style={styles.contextLabel}>{t("ask.selectedProblem")}</Text>
            <Text style={styles.contextValue}>
              {problem
                ? `${problem.emoji} ${pick(problem.title_en, problem.title_hi)}`
                : "—"}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.slotCard}>
        <View style={styles.dayTabs}>
          {(["today", "tomorrow"] as const).map((dayKey) => {
            const active = day === dayKey;
            return (
              <Button
                key={dayKey}
                label={t(dayKey === "today" ? "ask.today" : "ask.tomorrow")}
                variant={active ? "primary" : "secondary"}
                size="sm"
                onPress={() => setDay(dayKey)}
                style={{ flex: 1 }}
              />
            );
          })}
        </View>

        <Text style={styles.slotLabel}>
          {lang === "hi" ? "उपलब्ध समय" : "Available slots"}
        </Text>

        <View style={styles.timeGrid}>
          {times.map((time) => {
            const active = draft.slot?.day === day && draft.slot?.time === time;
            return (
              <Button
                key={time}
                label={time}
                variant={active ? "primary" : "secondary"}
                size="md"
                icon={active ? "checkmark-circle" : "time-outline"}
                onPress={() => setTime(time)}
                style={{ flexGrow: 1, flexBasis: "30%", minWidth: 120 }}
              />
            );
          })}
        </View>

        <View style={styles.callNote}>
          <Ionicons name="call-outline" size={16} color={colors.green} />
          <View style={{ flex: 1 }}>
            <Text style={styles.callNoteTitle}>{t("ask.callType")}</Text>
            <Text style={styles.callNoteBody}>{t("ask.expertCalls")}</Text>
          </View>
          <Text style={styles.phone}>{user?.phone ?? "—"}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          label={t("ask.confirm")}
          icon="checkmark-circle-outline"
          size="lg"
          onPress={confirm}
        />
        <View style={styles.footerNotes}>
          <View style={styles.footerNoteRow}>
            <Ionicons
              name="notifications-outline"
              size={13}
              color={colors.muted}
            />
            <Text style={styles.footerNote}>{t("ask.smsNote")}</Text>
          </View>
          <View style={styles.footerNoteRow}>
            <Ionicons
              name="information-circle-outline"
              size={13}
              color={colors.muted}
            />
            <Text style={styles.footerNote}>{t("ask.disclaimer")}</Text>
          </View>
        </View>
      </View>
    </BookingShell>
  );
}

const styles = StyleSheet.create({
  expertCard: {
    gap: 14,
    marginBottom: 14,
  },
  expertTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 12,
  },
  expertName: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.ink,
  },
  expertTitle: {
    fontSize: 12.5,
    color: colors.muted,
  },
  expertMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 3,
  },
  expertMeta: {
    fontSize: 10.5,
    fontWeight: "600",
    color: colors.inkSoft,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
  },
  expertContext: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
  },
  contextItem: {
    flex: 1,
    gap: 2,
  },
  contextLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.muted,
  },
  contextValue: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.ink,
  },
  contextDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: colors.line,
    marginHorizontal: 12,
  },
  slotCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 18,
    gap: 13,
  },
  dayTabs: {
    flexDirection: "row",
    gap: 8,
  },
  slotLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: colors.muted,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  callNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 2,
  },
  callNoteTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
  },
  callNoteBody: {
    fontSize: 10.5,
    color: colors.inkSoft,
  },
  phone: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.green,
  },
  footer: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 12,
  },
  footerNotes: {
    gap: 5,
  },
  footerNoteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  footerNote: {
    flex: 1,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.muted,
  },
});
