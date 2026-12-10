import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PageShell } from "@/components/app-shell";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ModalSheet,
  StatusBadge,
  Tag,
} from "@/components/ui";
import { getCrop, getExpert, getProblem } from "@/data/seed";
import type { Consultation } from "@/data/types";
import { useApp } from "@/store/app-store";
import { colors, radius, type, webCursor } from "@/lib/theme";

export default function CallsScreen() {
  const { t, user, consultations, cancelConsultation } = useApp();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [cancelId, setCancelId] = useState<string | null>(null);

  if (!user) {
    return (
      <PageShell>
        <Card style={styles.signInCard}>
          <EmptyState
            icon="lock-closed-outline"
            title={t("calls.signInTitle")}
            body={t("calls.signInBody")}
            action={
              <Button
                label={t("common.signIn")}
                icon="log-in-outline"
                onPress={() => router.push("/login")}
              />
            }
          />
        </Card>
      </PageShell>
    );
  }

  const mine = consultations.filter((c) => c.farmerId === user.id);
  const upcoming = mine.filter(
    (c) => c.status === "scheduled" || c.status === "requested",
  );
  const past = mine.filter(
    (c) => c.status === "completed" || c.status === "cancelled",
  );
  const list = tab === "upcoming" ? upcoming : past;
  const cancelling = mine.find((c) => c.id === cancelId);

  return (
    <PageShell>
      <View style={styles.heading}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={styles.title}>{t("calls.title")}</Text>
          <Text style={styles.subtitle}>{t("calls.subtitle")}</Text>
        </View>
        <Button
          label={t("calls.book")}
          icon="add"
          size="sm"
          onPress={() => router.push("/ask")}
        />
      </View>

      <View style={styles.tabs}>
        {(
          [
            { id: "upcoming", label: t("calls.upcoming"), count: upcoming.length },
            { id: "past", label: t("calls.past"), count: past.length },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item.id)}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && { opacity: 0.8 },
                webCursor(),
              ]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.label}
              </Text>
              <View
                style={[styles.tabCount, active && styles.tabCountActive]}>
                <Text
                  style={[
                    styles.tabCountText,
                    active && styles.tabCountTextActive,
                  ]}>
                  {item.count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon="calendar-outline"
            title={t("calls.emptyTitle")}
            body={t("calls.emptyBody")}
            action={
              <Button
                label={t("calls.book")}
                icon="call-outline"
                onPress={() => router.push("/ask")}
              />
            }
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {list.map((item) => (
            <CallCard
              key={item.id}
              consultation={item}
              onCancel={
                item.status === "scheduled" || item.status === "requested"
                  ? () => setCancelId(item.id)
                  : undefined
              }
            />
          ))}
        </View>
      )}

      <ModalSheet
        visible={!!cancelling}
        onClose={() => setCancelId(null)}
        title={t("calls.cancelTitle")}
        subtitle={
          cancelling
            ? `${getCrop(cancelling.cropId)?.name_en ?? ""} · ${
                cancelling.slot.time
              }`
            : undefined
        }
        maxWidth={460}>
        <Text style={styles.cancelBody}>{t("calls.cancelBody")}</Text>
        <View style={styles.cancelActions}>
          <Button
            label={t("calls.keep")}
            variant="secondary"
            onPress={() => setCancelId(null)}
          />
          <Button
            label={t("calls.cancelConfirm")}
            variant="danger"
            icon="close-circle-outline"
            onPress={() => {
              if (cancelId) cancelConsultation(cancelId);
              setCancelId(null);
            }}
          />
        </View>
      </ModalSheet>
    </PageShell>
  );
}

function CallCard({
  consultation,
  onCancel,
}: {
  consultation: Consultation;
  onCancel?: () => void;
}) {
  const { t, pick } = useApp();
  const crop = getCrop(consultation.cropId);
  const problem = getProblem(consultation.problemId);
  const expert = getExpert(consultation.expertId);
  const dayLabel = t(
    consultation.slot.day === "today" ? "common.today" : "common.tomorrow",
  );

  return (
    <Card style={styles.callCard}>
      <View style={styles.callTop}>
        <View style={styles.callCrop}>
          <Text style={styles.callCropEmoji}>{crop?.emoji ?? "🌱"}</Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={styles.callTitleRow}>
            <Text style={styles.callTitle}>
              {crop ? pick(crop.name_en, crop.name_hi) : ""} ·{" "}
              {problem ? pick(problem.title_en, problem.title_hi) : ""}
            </Text>
            <StatusBadge status={consultation.status} />
          </View>
          <View style={styles.callMetaRow}>
            <Ionicons name="calendar-outline" size={12} color={colors.muted} />
            <Text style={styles.callMeta}>
              {dayLabel} · {consultation.slot.time}
            </Text>
            <View style={styles.dot} />
            <Ionicons name="call-outline" size={12} color={colors.muted} />
            <Text style={styles.callMeta}>{t("common.phoneCall")}</Text>
            {consultation.photos > 0 ? (
              <>
                <View style={styles.dot} />
                <Ionicons name="image-outline" size={12} color={colors.muted} />
                <Text style={styles.callMeta}>
                  {t("calls.photos", { n: consultation.photos })}
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </View>

      {expert ? (
        <View style={styles.expertRow}>
          <Avatar name={expert.name} size={36} tint={expert.tint} />
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={styles.expertName}>{expert.name}</Text>
            <Text style={styles.expertMeta}>
              {pick(expert.title_en, expert.title_hi)} ·{" "}
              {t("common.years", { n: expert.experienceYears })}
            </Text>
          </View>
          <Tag
            label={`★ ${expert.rating.toFixed(1)}`}
            bg={colors.amberLight}
            color={colors.amber}
          />
        </View>
      ) : (
        <View style={styles.expertRow}>
          <View style={styles.unassignedIcon}>
            <Ionicons name="person-add-outline" size={16} color={colors.amber} />
          </View>
          <Text style={styles.unassignedText}>{t("admin.unassigned")}</Text>
        </View>
      )}

      {consultation.note ? (
        <View style={styles.noteBox}>
          <Text style={styles.noteLabel}>{t("calls.yourNote")}</Text>
          <Text style={styles.noteText}>{consultation.note}</Text>
        </View>
      ) : null}

      {consultation.callNotes ? (
        <View style={styles.callNotesBox}>
          <View style={styles.callNotesHead}>
            <Ionicons
              name="document-text-outline"
              size={13}
              color={colors.green}
            />
            <Text style={styles.callNotesLabel}>{t("calls.notes")}</Text>
          </View>
          <Text style={styles.callNotesText}>{consultation.callNotes}</Text>
        </View>
      ) : null}

      <View style={styles.callFooter}>
        <View style={styles.callFooterMeta}>
          {consultation.rating ? (
            <Tag
              label={t("calls.rated", { n: consultation.rating })}
              bg={colors.amberLight}
              color={colors.amber}
              icon="star"
            />
          ) : null}
          {consultation.status === "cancelled" ? (
            <Text style={styles.cancelledNote}>
              {t("calls.cancelledNote")}
            </Text>
          ) : null}
        </View>
        <View style={styles.callActions}>
          <Button
            label={
              consultation.status === "completed"
                ? t("calls.bookAgain")
                : t("common.phoneCall")
            }
            variant="secondary"
            size="sm"
            icon={
              consultation.status === "completed" ? "refresh-outline" : "call-outline"
            }
            onPress={() => router.push("/ask")}
          />
          {onCancel ? (
            <Button
              label={t("calls.cancel")}
              variant="ghost"
              size="sm"
              onPress={onCancel}
            />
          ) : null}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 18,
  },
  title: {
    ...type.h1,
    fontSize: 34,
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tabActive: {
    backgroundColor: colors.greenDeep,
    borderColor: colors.greenDeep,
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.inkSoft,
  },
  tabTextActive: {
    color: colors.white,
    fontWeight: "800",
  },
  tabCount: {
    minWidth: 20,
    paddingHorizontal: 5,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.bgAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  tabCountActive: {
    backgroundColor: "rgba(190,242,100,0.2)",
  },
  tabCountText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: colors.inkSoft,
  },
  tabCountTextActive: {
    color: colors.lime,
  },
  list: {
    gap: 14,
  },
  callCard: {
    gap: 13,
  },
  callTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  callCrop: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  callCropEmoji: {
    fontSize: 23,
  },
  callTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  callTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    color: colors.ink,
    flexShrink: 1,
  },
  callMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
  },
  callMeta: {
    fontSize: 11,
    color: colors.muted,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
    marginHorizontal: 2,
  },
  expertRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 10,
  },
  expertName: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
  },
  expertMeta: {
    fontSize: 10.5,
    color: colors.muted,
  },
  unassignedIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.amberLight,
    alignItems: "center",
    justifyContent: "center",
  },
  unassignedText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.amber,
  },
  noteBox: {
    borderLeftWidth: 2,
    borderLeftColor: colors.lineStrong,
    paddingLeft: 10,
    gap: 2,
  },
  noteLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.muted,
  },
  noteText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  callNotesBox: {
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  callNotesHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  callNotesLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.green,
  },
  callNotesText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  callFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 9,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 11,
  },
  callFooterMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    flex: 1,
  },
  cancelledNote: {
    fontSize: 11,
    color: colors.red,
    fontWeight: "600",
  },
  callActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cancelBody: {
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  cancelActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 4,
  },
  signInCard: {
    maxWidth: 520,
    alignSelf: "center",
    width: "100%",
  },
});
