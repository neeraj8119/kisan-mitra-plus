import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import type { PropsWithChildren } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { PageShell } from "@/components/app-shell";
import { Card, Divider } from "@/components/ui";
import { getCrop, getProblem, PLAN, PLAN_NAME, PLAN_PRICE } from "@/data/seed";
import { useApp } from "@/store/app-store";
import { colors, radius, type, webCursor } from "@/lib/theme";

const stepKeys = [
  "ask.stepCrop",
  "ask.stepProblem",
  "ask.stepDetails",
  "ask.stepTime",
];

export function Stepper({ current }: { current: number }) {
  const { t } = useApp();
  return (
    <View style={styles.stepper}>
      <View style={styles.stepperTrack}>
        <View style={styles.stepperLineBase} />
        <View
          style={[
            styles.stepperLineFill,
            { width: `${Math.min(100, (current / 3) * 100)}%` },
          ]}
        />
      </View>
      <View style={styles.stepperNodes}>
        {stepKeys.map((key, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <View key={key} style={styles.stepNode}>
              <View
                style={[
                  styles.stepCircle,
                  done && styles.stepCircleDone,
                  active && styles.stepCircleActive,
                ]}>
                {done ? (
                  <Ionicons
                    name="checkmark"
                    size={14}
                    color={colors.white}
                  />
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      active && styles.stepNumberActive,
                    ]}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  (active || done) && styles.stepLabelActive,
                ]}>
                {t(key)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function BookingSummary() {
  const { t, lang, draft, pick } = useApp();
  const crop = getCrop(draft.cropId);
  const problem = getProblem(draft.problemId);

  const rows: { label: string; value: string; muted?: boolean }[] = [
    {
      label: t("ask.selectedCrop"),
      value: crop ? `${crop.emoji} ${pick(crop.name_en, crop.name_hi)}` : t("ask.notSelected"),
      muted: !crop,
    },
    {
      label: t("ask.selectedProblem"),
      value: problem
        ? `${problem.emoji} ${pick(problem.title_en, problem.title_hi)}`
        : t("ask.notSelected"),
      muted: !problem,
    },
    {
      label: t("ask.selectedDetails"),
      value:
        draft.photos > 0
          ? t("ask.photoCount", { n: draft.photos })
          : t("ask.noPhotos"),
      muted: draft.photos === 0,
    },
    {
      label: t("ask.selectedTime"),
      value: draft.slot
        ? `${t(draft.slot.day === "today" ? "common.today" : "common.tomorrow")} · ${draft.slot.time}`
        : t("ask.notSelected"),
      muted: !draft.slot,
    },
  ];

  const hasAnything = !!crop;

  return (
    <Card style={styles.summaryCard} padding={20}>
      <View style={styles.summaryHeader}>
        <View style={styles.summaryIcon}>
          <Ionicons name="receipt-outline" size={16} color={colors.green} />
        </View>
        <Text style={styles.summaryTitle}>{t("ask.summary")}</Text>
      </View>

      <View style={styles.planBox}>
        <View style={styles.planTop}>
          <Ionicons name="leaf-outline" size={14} color={colors.amber} />
          <Text style={styles.planLabel}>{t("ask.plan")}</Text>
        </View>
        <Text style={styles.planName}>
          {t("ask.planPrice", {
            name: PLAN_NAME[lang],
            price: PLAN_PRICE[lang],
            duration: t("common.month"),
          })}
        </Text>
        <Text style={styles.planNote}>{t("ask.noHidden")}</Text>
        <View style={styles.planRule} />
        <Text style={styles.planCalls}>
          {pick(
            `${PLAN.callsIncluded} expert calls included each month.`,
            `हर महीने ${PLAN.callsIncluded} विशेषज्ञ कॉल शामिल।`,
          )}
        </Text>
      </View>

      <View style={styles.summaryRows}>
        {rows.map((row, index) => (
          <View key={row.label}>
            {index > 0 ? <Divider style={{ marginBottom: 10 }} /> : null}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryRowLabel}>{row.label}</Text>
              <Text
                style={[
                  styles.summaryRowValue,
                  row.muted && styles.summaryRowValueMuted,
                ]}
                numberOfLines={2}>
                {row.value}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {!hasAnything ? (
        <Text style={styles.summaryHint}>{t("ask.summaryEmpty")}</Text>
      ) : null}

      <View style={styles.disclaimer}>
        <Ionicons
          name="information-circle-outline"
          size={15}
          color={colors.muted}
        />
        <Text style={styles.disclaimerText}>{t("ask.disclaimer")}</Text>
      </View>
    </Card>
  );
}

export function BookingShell({
  step,
  title,
  subtitle,
  backHref,
  children,
}: PropsWithChildren<{
  step: number;
  title: string;
  subtitle: string;
  backHref?: string;
}>) {
  const { t } = useApp();
  const { width } = useWindowDimensions();
  const stacked = width < 960;
  const pathname = usePathname();

  return (
    <PageShell>
      <View style={styles.breadcrumbRow}>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push(backHref ? (backHref as never) : "/")}
          style={({ pressed }) => [
            styles.breadcrumb,
            pressed && { opacity: 0.7 },
            webCursor(),
          ]}>
          <Ionicons
            name="arrow-back"
            size={14}
            color={colors.green}
          />
          <Text style={styles.breadcrumbText}>
            {pathname === "/ask" ? t("nav.home") : t("ask.breadcrumb")}
          </Text>
        </Pressable>
        <Text style={styles.crumbStep}>{t("ask.stepLabel", { n: step })}</Text>
      </View>

      <View style={styles.askHeading}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={styles.askTitle}>{title}</Text>
          <Text style={styles.askSubtitle}>{subtitle}</Text>
        </View>
      </View>

      <Stepper current={step - 1} />

      <View
        style={[
          styles.askGrid,
          stacked && { flexDirection: "column" },
        ]}>
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        <View style={stacked ? undefined : styles.summaryCol}>
          <BookingSummary />
        </View>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  stepper: {
    marginTop: 18,
    marginBottom: 26,
    maxWidth: 720,
  },
  stepperTrack: {
    position: "absolute",
    left: "10%",
    right: "10%",
    top: 15,
    height: 2,
    backgroundColor: colors.line,
    borderRadius: 2,
  },
  stepperLineBase: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.line,
  },
  stepperLineFill: {
    height: 2,
    backgroundColor: colors.green,
    borderRadius: 2,
  },
  stepperNodes: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepNode: {
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.lineStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: {
    borderColor: colors.green,
    backgroundColor: colors.greenSoft,
  },
  stepCircleDone: {
    borderColor: colors.green,
    backgroundColor: colors.green,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.muted,
  },
  stepNumberActive: {
    color: colors.green,
  },
  stepLabel: {
    fontSize: 11.5,
    fontWeight: "600",
    color: colors.muted,
    textAlign: "center",
  },
  stepLabelActive: {
    color: colors.ink,
    fontWeight: "800",
  },
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  breadcrumbText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.green,
  },
  crumbStep: {
    ...type.eyebrow,
    color: colors.muted,
    fontSize: 10.5,
  },
  askHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 20,
  },
  askTitle: {
    fontSize: 31,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: colors.ink,
  },
  askSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
    maxWidth: 620,
  },
  askGrid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 22,
  },
  summaryCol: {
    width: 336,
    flexShrink: 0,
  },
  summaryCard: {
    gap: 16,
    backgroundColor: colors.surfaceAlt,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  summaryIcon: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    color: colors.ink,
  },
  planBox: {
    backgroundColor: colors.amberLight,
    borderRadius: radius.md,
    padding: 14,
    gap: 5,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  planTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  planLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.amber,
  },
  planName: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: "800",
    color: "#78350f",
  },
  planNote: {
    fontSize: 11.5,
    lineHeight: 16,
    color: "#92400e",
  },
  planRule: {
    height: 1,
    backgroundColor: "rgba(180,83,9,0.22)",
    marginVertical: 5,
  },
  planCalls: {
    fontSize: 11,
    fontWeight: "600",
    color: "#92400e",
  },
  summaryRows: {
    gap: 10,
  },
  summaryRow: {
    gap: 3,
  },
  summaryRowLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.muted,
  },
  summaryRowValue: {
    fontSize: 13.5,
    fontWeight: "700",
    color: colors.ink,
    lineHeight: 19,
  },
  summaryRowValueMuted: {
    color: colors.muted,
    fontWeight: "500",
  },
  summaryHint: {
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.muted,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.sm,
    padding: 9,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
});
