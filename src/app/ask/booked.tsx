import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { PageShell } from "@/components/app-shell";
import { Avatar, Button, Card, Tag } from "@/components/ui";
import { getCrop, getExpert, getProblem } from "@/data/seed";
import { useApp } from "@/store/app-store";
import { colors, radius } from "@/lib/theme";

export default function BookedScreen() {
  const { t, pick, consultations, user } = useApp();
  const params = useLocalSearchParams<{ id?: string }>();
  const booking = consultations.find((item) => item.id === params.id);

  if (!booking) {
    return (
      <PageShell>
        <Card style={styles.notFound}>
          <Ionicons
            name="alert-circle-outline"
            size={30}
            color={colors.muted}
          />
          <Text style={styles.notFoundTitle}>{t("ask.bookedNotFound")}</Text>
          <Button
            label={t("notFound.cta")}
            icon="arrow-back"
            onPress={() => router.replace("/")}
          />
        </Card>
      </PageShell>
    );
  }

  const crop = getCrop(booking.cropId);
  const problem = getProblem(booking.problemId);
  const expert = getExpert(booking.expertId);
  const dayLabel = t(
    booking.slot.day === "today" ? "common.today" : "common.tomorrow",
  );

  const rows = [
    {
      label: t("ask.expertLabel"),
      value: expert?.name ?? t("admin.unassigned"),
    },
    {
      label: t("ask.selectedCrop"),
      value: crop ? `${crop.emoji} ${pick(crop.name_en, crop.name_hi)}` : "—",
    },
    {
      label: t("ask.selectedProblem"),
      value: problem
        ? `${problem.emoji} ${pick(problem.title_en, problem.title_hi)}`
        : "—",
    },
    {
      label: t("ask.when"),
      value: `${dayLabel} · ${booking.slot.time}`,
    },
    {
      label: t("ask.phoneLabel"),
      value: booking.phone,
    },
  ];

  return (
    <PageShell>
      <View style={styles.wrap}>
        <Card style={styles.successCard}>
          <View style={styles.check}>
            <Ionicons name="checkmark" size={32} color={colors.greenDeep} />
          </View>
          <Tag
            label={t("status.scheduled")}
            bg={colors.greenSoft}
            color={colors.green}
            icon="checkmark-circle-outline"
          />
          <Text style={styles.title}>{t("ask.bookedTitle")}</Text>
          <Text style={styles.subtitle}>
            {t("ask.bookedSub", { phone: user?.phone ?? booking.phone })}
          </Text>

          {expert ? (
            <View style={styles.expertRow}>
              <Avatar name={expert.name} size={46} tint={expert.tint} />
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={styles.expertName}>{expert.name}</Text>
                <Text style={styles.expertTitle}>
                  {pick(expert.title_en, expert.title_hi)} ·{" "}
                  {t("common.years", { n: expert.experienceYears })}
                </Text>
              </View>
              <View style={styles.ratingPill}>
                <Ionicons name="star" size={11} color={colors.amber} />
                <Text style={styles.ratingText}>
                  {expert.rating.toFixed(1)}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.rows}>
            {rows.map((row, index) => (
              <View
                key={row.label}
                style={[
                  styles.row,
                  index > 0 && styles.rowBorder,
                ]}>
                <Text style={styles.rowLabel}>{row.label}</Text>
                <Text style={styles.rowValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.nextBox}>
            <Text style={styles.nextTitle}>
              {pick("What happens next", "आगे क्या होगा")}
            </Text>
            {[
              pick(
                "You get an SMS reminder 15 minutes before the call.",
                "कॉल से 15 मिनट पहले SMS रिमाइंडर मिलेगा।",
              ),
              pick(
                "The expert calls your saved number at the chosen time.",
                "विशेषज्ञ चुने समय पर आपके सेव नंबर पर कॉल करेंगे।",
              ),
              pick(
                "Your call notes appear under My calls after the call.",
                "कॉल के बाद विशेषज्ञ के नोट्स मेरी कॉल में दिखेंगे।",
              ),
            ].map((line) => (
              <View key={line} style={styles.nextRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={colors.green}
                />
                <Text style={styles.nextText}>{line}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Button
              label={t("ask.bookedCta")}
              icon="call-outline"
              onPress={() => router.replace("/calls")}
            />
            <Button
              label={t("ask.bookAnother")}
              variant="secondary"
              icon="add"
              onPress={() => router.replace("/ask")}
            />
            <Button
              label={t("ask.bookedHome")}
              variant="ghost"
              onPress={() => router.replace("/")}
            />
          </View>
        </Card>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  wrap: {
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  successCard: {
    alignItems: "center",
    gap: 12,
    padding: 30,
  },
  check: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.ink,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 420,
  },
  expertRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    alignSelf: "stretch",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
  },
  expertName: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.ink,
  },
  expertTitle: {
    fontSize: 11,
    color: colors.muted,
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.amberLight,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.amber,
  },
  rows: {
    alignSelf: "stretch",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 11,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  rowValue: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "right",
  },
  nextBox: {
    alignSelf: "stretch",
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    padding: 14,
    gap: 8,
  },
  nextTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.green,
  },
  nextRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  nextText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.inkSoft,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 9,
    marginTop: 4,
  },
  notFound: {
    alignItems: "center",
    gap: 12,
    padding: 40,
    maxWidth: 460,
    alignSelf: "center",
    width: "100%",
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
});
