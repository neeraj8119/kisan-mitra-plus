import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { PageShell } from "@/components/app-shell";
import {
  Avatar,
  Button,
  Card,
  SectionHeading,
  Tag,
} from "@/components/ui";
import {
  crops,
  getCrop,
  getExpert,
  getProblem,
  problems,
} from "@/data/seed";
import type { Article, Video } from "@/data/types";
import { useApp } from "@/store/app-store";
import {
  cardShadow,
  colors,
  radius,
  type,
  webCursor,
} from "@/lib/theme";

const trustItems = [
  { icon: "shield-checkmark-outline" as const, key: "home.trustExperts" },
  { icon: "language-outline" as const, key: "home.trustLanguages" },
  { icon: "pricetag-outline" as const, key: "home.trustPricing" },
];

export default function HomeScreen() {
  const {
    t,
    pick,
    user,
    consultations,
    articles,
    videos,
    startBooking,
  } = useApp();
  const { width } = useWindowDimensions();
  const stackedHero = width < 900;

  const publishedArticles = articles.filter((a) => a.status === "published");
  const publishedVideos = videos.filter((v) => v.status === "published");
  const userCalls = consultations.filter((c) => c.farmerId === user?.id);
  const upcomingCall =
    userCalls.find((c) => c.status === "scheduled") ??
    userCalls.find((c) => c.status === "requested");

  const featuredArticle =
    publishedArticles.find((a) => a.id === "a6") ?? publishedArticles[0];
  const featuredVideo = publishedVideos[0];

  const openCrop = (cropId: string) => {
    startBooking({ cropId });
    router.push("/ask/problem");
  };

  const openProblem = (problemId: string) => {
    startBooking({ problemId });
    router.push("/ask");
  };

  return (
    <PageShell>
      <LinearGradient
        colors={[colors.greenDeep, colors.greenDark, "#1c5a33"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, width < 600 && styles.heroNarrow]}>
        <View
          style={[
            styles.heroRow,
            stackedHero && { flexDirection: "column" },
          ]}>
          <View style={styles.heroCopy}>
            <View style={styles.heroEyebrow}>
              <View style={styles.heroDot} />
              <Text style={styles.heroEyebrowText}>{t("home.eyebrow")}</Text>
            </View>
            <Text
              style={[
                styles.heroTitle,
                width < 600 && styles.heroTitleNarrow,
              ]}>
              {t("home.title")}
            </Text>
            <Text style={styles.heroSubtitle}>{t("home.subtitle")}</Text>

            <View style={styles.heroActions}>
              <Button
                label={t("home.cta")}
                size="lg"
                variant="lime"
                icon="call-outline"
                onPress={() => {
                  startBooking();
                  router.push("/ask");
                }}
              />
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push("/learn")}
                style={({ pressed }) => [
                  styles.heroSecondary,
                  pressed && { opacity: 0.75 },
                  webCursor(),
                ]}>
                <Text style={styles.heroSecondaryText}>
                  {t("home.ctaSecondary")}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color={colors.lime}
                />
              </Pressable>
            </View>

            <View style={styles.trustRow}>
              {trustItems.map((item) => (
                <View key={item.key} style={styles.trustItem}>
                  <Ionicons
                    name={item.icon}
                    size={14}
                    color={colors.lime}
                  />
                  <Text style={styles.trustText}>{t(item.key)}</Text>
                </View>
              ))}
            </View>
          </View>

          <View
            style={[
              styles.weatherCard,
              stackedHero && { width: "100%", maxWidth: undefined },
            ]}>
            <View style={styles.weatherTop}>
              <View style={styles.weatherIcon}>
                <Ionicons name="partly-sunny" size={24} color="#fde68a" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.weatherLabel}>{t("home.weather")}</Text>
                <Text style={styles.weatherLocation}>
                  {t("home.weatherLocation")}
                </Text>
              </View>
              <Tag
                label={t("home.sample")}
                bg="rgba(255,255,255,0.12)"
                color="rgba(255,255,255,0.72)"
              />
            </View>

            <View style={styles.weatherMiddle}>
              <Text style={styles.weatherTemp}>24°</Text>
              <View style={styles.weatherMeta}>
                <View style={styles.weatherMetaRow}>
                  <Ionicons
                    name="water-outline"
                    size={13}
                    color="rgba(255,255,255,0.6)"
                  />
                  <Text style={styles.weatherMetaText}>
                    {t("home.humidity")} 58%
                  </Text>
                </View>
                <View style={styles.weatherMetaRow}>
                  <Ionicons
                    name="speedometer-outline"
                    size={13}
                    color="rgba(255,255,255,0.6)"
                  />
                  <Text style={styles.weatherMetaText}>
                    {t("home.wind")} 8 km/h
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.weatherAdvice}>
              <Ionicons
                name="bulb-outline"
                size={14}
                color={colors.lime}
              />
              <Text style={styles.weatherAdviceText}>
                {t("home.weatherAdvice")}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <SectionHeading
          title={t("home.cropTitle")}
          subtitle={t("home.cropSubtitle")}
          action={
            <Button
              label={t("home.allCrops")}
              variant="ghost"
              size="sm"
              iconRight="arrow-forward"
              onPress={() => router.push("/ask")}
            />
          }
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cropRow}>
          {crops.map((crop) => (
            <Pressable
              key={crop.id}
              accessibilityRole="button"
              accessibilityLabel={pick(crop.name_en, crop.name_hi)}
              onPress={() => openCrop(crop.id)}
              style={({ pressed }) => [
                styles.cropTile,
                pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
                webCursor(),
              ]}>
              <View style={styles.cropEmojiWrap}>
                <Text style={styles.cropEmoji}>{crop.emoji}</Text>
              </View>
              <Text style={styles.cropName}>
                {pick(crop.name_en, crop.name_hi)}
              </Text>
              <Text style={styles.cropSeason}>
                {pick(crop.season_en, crop.season_hi)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeading
          title={t("home.problemTitle")}
          subtitle={t("home.problemSubtitle")}
        />
        <View style={styles.problemGrid}>
          {problems.map((problem) => (
            <Pressable
              key={problem.id}
              accessibilityRole="button"
              accessibilityLabel={pick(problem.title_en, problem.title_hi)}
              onPress={() => openProblem(problem.id)}
              style={({ pressed }) => [
                styles.problemCard,
                pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 },
                webCursor(),
              ]}>
              <View
                style={[
                  styles.problemIcon,
                  { backgroundColor: problem.tint },
                ]}>
                <Text style={styles.problemEmoji}>{problem.emoji}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.problemTitle}>
                  {pick(problem.title_en, problem.title_hi)}
                </Text>
                <Text style={styles.problemDesc} numberOfLines={2}>
                  {pick(problem.description_en, problem.description_hi)}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.muted}
              />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.twoCol}>
        <Card style={styles.upcomingCard}>
          <View style={styles.upcomingHeader}>
            <View style={styles.upcomingIcon}>
              <Ionicons name="calendar-outline" size={17} color={colors.green} />
            </View>
            <Text style={styles.upcomingTitle}>{t("home.upcoming")}</Text>
          </View>

          {upcomingCall ? (
            <UpcomingCall id={upcomingCall.id} />
          ) : (
            <View style={styles.upcomingEmpty}>
              <Text style={styles.upcomingEmptyTitle}>
                {t("home.upcomingEmptyTitle")}
              </Text>
              <Text style={styles.upcomingEmptyBody}>
                {t("home.upcomingEmptyBody")}
              </Text>
              <Button
                label={t("home.upcomingAction")}
                size="sm"
                icon="call-outline"
                onPress={() => router.push("/ask")}
              />
            </View>
          )}
        </Card>

        <Card style={styles.helpCard}>
          <View style={styles.helpTop}>
            <Ionicons name="headset-outline" size={22} color={colors.lime} />
            <Text style={styles.helpKicker}>KISAN MITRA PLUS</Text>
          </View>
          <Text style={styles.helpTitle}>
            {pick(
              "Not sure which call to book?",
              "समझ नहीं आ रहा कौन सी कॉल बुक करें?",
            )}
          </Text>
          <Text style={styles.helpBody}>
            {pick(
              "Start with your crop. We pick a verified expert for that crop and problem, and call you at the time you choose.",
              "अपनी फसल से शुरू करें। हम उस फसल और समस्या के सत्यापित विशेषज्ञ चुनते हैं और आपके चुने समय पर कॉल करते हैं।",
            )}
          </Text>
          <View style={styles.helpSteps}>
            {[
              pick("Pick crop", "फसल चुनें"),
              pick("Describe it", "समस्या बताएं"),
              pick("Choose a slot", "समय चुनें"),
            ].map((step, index) => (
              <View key={step} style={styles.helpStep}>
                <View style={styles.helpStepNum}>
                  <Text style={styles.helpStepNumText}>{index + 1}</Text>
                </View>
                <Text style={styles.helpStepText}>{step}</Text>
              </View>
            ))}
          </View>
          <Button
            label={t("home.cta")}
            variant="dark"
            iconRight="arrow-forward"
            onPress={() => router.push("/ask")}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading
          title={t("home.tips")}
          subtitle={t("home.tipsSubtitle")}
          action={
            <Button
              label={t("home.viewAll")}
              variant="ghost"
              size="sm"
              iconRight="arrow-forward"
              onPress={() => router.push("/learn")}
            />
          }
        />
        <View style={styles.tipsGrid}>
          {featuredArticle ? (
            <ArticleCard article={featuredArticle} />
          ) : null}
          {featuredVideo ? <VideoCard video={featuredVideo} /> : null}
          {publishedArticles[1] ? (
            <ArticleCard article={publishedArticles[1]} />
          ) : null}
        </View>
      </View>
    </PageShell>
  );
}

function UpcomingCall({ id }: { id: string }) {
  const { t, pick, consultations, lang } = useApp();
  const consultation = consultations.find((c) => c.id === id);
  if (!consultation) return null;
  const crop = getCrop(consultation.cropId);
  const problem = getProblem(consultation.problemId);
  const expert = getExpert(consultation.expertId);
  const dayLabel = t(
    consultation.slot.day === "today" ? "common.today" : "common.tomorrow",
  );

  return (
    <View style={styles.upcomingBody}>
      <View style={styles.upcomingRow}>
        <View style={styles.upcomingCrop}>
          <Text style={styles.upcomingCropEmoji}>{crop?.emoji ?? "🌱"}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.upcomingCropName}>
            {crop ? pick(crop.name_en, crop.name_hi) : ""} ·{" "}
            {problem ? pick(problem.title_en, problem.title_hi) : ""}
          </Text>
          <Text style={styles.upcomingMeta}>
            {dayLabel} · {consultation.slot.time} · {t("common.phoneCall")}
          </Text>
        </View>
      </View>

      {expert ? (
        <View style={styles.upcomingExpert}>
          <Avatar name={expert.name} size={38} tint={expert.tint} />
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={styles.upcomingExpertName}>{expert.name}</Text>
            <Text style={styles.upcomingExpertMeta}>
              {pick(expert.title_en, expert.title_hi)} ·{" "}
              {t("common.years", { n: expert.experienceYears })}
            </Text>
          </View>
          <Ionicons
            name="star"
            size={13}
            color={colors.amber}
          />
          <Text style={styles.upcomingRating}>
            {expert.rating.toFixed(1)}
          </Text>
        </View>
      ) : null}

      <View style={styles.upcomingFooter}>
        <View style={styles.upcomingSms}>
          <Ionicons
            name="notifications-outline"
            size={13}
            color={colors.muted}
          />
          <Text style={styles.upcomingSmsText}>{t("ask.smsNote")}</Text>
        </View>
        <Button
          label={t("home.viewCall")}
          size="sm"
          variant="secondary"
          onPress={() => router.push("/calls")}
        />
      </View>
      <Text style={styles.upcomingLangHidden}>{lang}</Text>
    </View>
  );
}

function ArticleCard({ article }: { article: Article }) {
  const { t, pick } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pick(article.title_en, article.title_hi)}
      onPress={() => router.push(`/learn?open=article-${article.id}`)}
      style={({ pressed }) => [
        styles.tipCard,
        pressed && { transform: [{ translateY: -2 }] },
        webCursor(),
      ]}>
      <LinearGradient
        colors={article.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tipThumb}>
        <Text style={styles.tipEmoji}>{article.emoji}</Text>
        <View style={styles.tipKind}>
          <Ionicons name="document-text-outline" size={11} color="#fff" />
          <Text style={styles.tipKindText}>{t("home.tipsArticle")}</Text>
        </View>
      </LinearGradient>
      <View style={styles.tipBody}>
        <Text style={styles.tipTitle} numberOfLines={2}>
          {pick(article.title_en, article.title_hi)}
        </Text>
        <Text style={styles.tipExcerpt} numberOfLines={2}>
          {pick(article.excerpt_en, article.excerpt_hi)}
        </Text>
        <View style={styles.tipMetaRow}>
          <Text style={styles.tipMeta}>
            {t("common.minRead", { n: article.readMins })}
          </Text>
          <Ionicons name="arrow-forward" size={13} color={colors.green} />
        </View>
      </View>
    </Pressable>
  );
}

function VideoCard({ video }: { video: Video }) {
  const { t, pick } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pick(video.title_en, video.title_hi)}
      onPress={() => router.push(`/learn?open=video-${video.id}`)}
      style={({ pressed }) => [
        styles.tipCard,
        pressed && { transform: [{ translateY: -2 }] },
        webCursor(),
      ]}>
      <LinearGradient
        colors={video.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tipThumb}>
        <Text style={styles.tipEmoji}>{video.emoji}</Text>
        <View style={styles.playBadge}>
          <Ionicons name="play" size={18} color={colors.greenDeep} />
        </View>
        <View style={styles.tipKind}>
          <Ionicons name="videocam-outline" size={11} color="#fff" />
          <Text style={styles.tipKindText}>{t("home.tipsVideo")}</Text>
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
      </LinearGradient>
      <View style={styles.tipBody}>
        <Text style={styles.tipTitle} numberOfLines={2}>
          {pick(video.title_en, video.title_hi)}
        </Text>
        <Text style={styles.tipExcerpt} numberOfLines={2}>
          {t("learn.by", {
            name: pick(video.author_en, video.author_hi),
          })}
        </Text>
        <View style={styles.tipMetaRow}>
          <Text style={styles.tipMeta}>{t("learn.videos")}</Text>
          <Ionicons name="arrow-forward" size={13} color={colors.green} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    padding: 30,
    overflow: "hidden",
    ...cardShadow,
  },
  heroNarrow: {
    padding: 20,
    borderRadius: radius.lg,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 30,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
    gap: 16,
  },
  heroEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    backgroundColor: "rgba(190,242,100,0.12)",
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.lime,
  },
  heroEyebrowText: {
    ...type.eyebrow,
    color: colors.lime,
    fontSize: 10,
  },
  heroTitle: {
    fontSize: 41,
    lineHeight: 48,
    fontWeight: "800",
    letterSpacing: -1.1,
    color: colors.white,
    maxWidth: 560,
  },
  heroTitleNarrow: {
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.7,
  },
  heroSubtitle: {
    fontSize: 15,
    lineHeight: 24,
    color: "rgba(255,255,255,0.74)",
    maxWidth: 540,
  },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 18,
    marginTop: 4,
  },
  heroSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroSecondaryText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: colors.lime,
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 6,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  trustText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.74)",
  },
  weatherCard: {
    width: 296,
    flexShrink: 0,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    padding: 18,
    gap: 14,
  },
  weatherTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  weatherIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(253,230,138,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  weatherLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },
  weatherLocation: {
    fontSize: 11.5,
    color: "rgba(255,255,255,0.58)",
  },
  weatherMiddle: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  weatherTemp: {
    fontSize: 46,
    lineHeight: 50,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: -2,
  },
  weatherMeta: {
    gap: 5,
    paddingBottom: 6,
  },
  weatherMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  weatherMetaText: {
    fontSize: 11.5,
    color: "rgba(255,255,255,0.66)",
  },
  weatherAdvice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.13)",
    paddingTop: 12,
  },
  weatherAdviceText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: "rgba(255,255,255,0.74)",
  },
  section: {
    marginTop: 34,
  },
  cropRow: {
    gap: 12,
    paddingBottom: 4,
  },
  cropTile: {
    width: 104,
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  cropEmojiWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 3,
  },
  cropEmoji: {
    fontSize: 24,
  },
  cropName: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
  cropSeason: {
    fontSize: 10.5,
    color: colors.muted,
  },
  problemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  problemCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 15,
  },
  problemIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  problemEmoji: {
    fontSize: 20,
  },
  problemTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.ink,
  },
  problemDesc: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
  },
  twoCol: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: 16,
    marginTop: 32,
  },
  upcomingCard: {
    flexGrow: 2,
    flexBasis: "58%",
    minWidth: 300,
    gap: 14,
  },
  upcomingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  upcomingIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.ink,
  },
  upcomingEmpty: {
    alignItems: "flex-start",
    gap: 7,
    paddingVertical: 12,
  },
  upcomingEmptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
  },
  upcomingEmptyBody: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    maxWidth: 380,
    marginBottom: 5,
  },
  upcomingBody: {
    gap: 13,
  },
  upcomingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 12,
  },
  upcomingCrop: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  upcomingCropEmoji: {
    fontSize: 21,
  },
  upcomingCropName: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.ink,
  },
  upcomingMeta: {
    fontSize: 11.5,
    color: colors.muted,
  },
  upcomingExpert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  upcomingExpertName: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.ink,
  },
  upcomingExpertMeta: {
    fontSize: 11,
    color: colors.muted,
  },
  upcomingRating: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.amber,
  },
  upcomingFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
  },
  upcomingSms: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
    minWidth: 170,
  },
  upcomingSmsText: {
    fontSize: 10.5,
    color: colors.muted,
    flexShrink: 1,
  },
  upcomingLangHidden: {
    height: 0,
    fontSize: 1,
    opacity: 0,
  },
  helpCard: {
    flexGrow: 1,
    flexBasis: "34%",
    minWidth: 276,
    backgroundColor: colors.greenDeep,
    borderColor: colors.greenDeep,
    gap: 10,
  },
  helpTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  helpKicker: {
    ...type.eyebrow,
    color: colors.lime,
    fontSize: 9.5,
  },
  helpTitle: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: "800",
    color: colors.white,
    marginTop: 2,
  },
  helpBody: {
    fontSize: 12.5,
    lineHeight: 19,
    color: "rgba(255,255,255,0.66)",
  },
  helpSteps: {
    gap: 7,
    marginVertical: 5,
  },
  helpStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  helpStepNum: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(190,242,100,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  helpStepNumText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: colors.lime,
  },
  helpStepText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
  },
  tipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  tipCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 250,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  tipThumb: {
    height: 116,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  tipEmoji: {
    fontSize: 38,
    opacity: 0.9,
  },
  tipKind: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(6,40,19,0.5)",
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tipKindText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  playBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  durationBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(6,40,19,0.6)",
    borderRadius: radius.xs,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  durationText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },
  tipBody: {
    padding: 15,
    gap: 6,
  },
  tipTitle: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "800",
    color: colors.ink,
  },
  tipExcerpt: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    minHeight: 36,
  },
  tipMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  tipMeta: {
    fontSize: 10.5,
    fontWeight: "700",
    color: colors.green,
  },
});
