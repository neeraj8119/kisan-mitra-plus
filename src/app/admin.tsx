import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import {
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  ModalSheet,
  StatTile,
  StatusBadge,
  Tag,
} from "@/components/ui";
import {
  experts,
  getCrop,
  getExpert,
  getProblem,
} from "@/data/seed";
import type { Consultation, ConsultationStatus } from "@/data/types";
import { useApp } from "@/store/app-store";
import {
  cardShadow,
  colors,
  layout,
  radius,
  type,
  webCursor,
} from "@/lib/theme";

type Section =
  | "dashboard"
  | "consultations"
  | "experts"
  | "farmers"
  | "content"
  | "crops"
  | "plans"
  | "reports";

type QueueFilter = "all" | ConsultationStatus;

const navItems: {
  id: Section;
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: "dashboard", key: "admin.nav.dashboard", icon: "grid-outline" },
  {
    id: "consultations",
    key: "admin.nav.consultations",
    icon: "call-outline",
  },
  { id: "experts", key: "admin.nav.experts", icon: "people-outline" },
  { id: "farmers", key: "admin.nav.farmers", icon: "person-outline" },
  { id: "content", key: "admin.nav.content", icon: "document-text-outline" },
  { id: "crops", key: "admin.nav.crops", icon: "leaf-outline" },
  { id: "plans", key: "admin.nav.plans", icon: "card-outline" },
  { id: "reports", key: "admin.nav.reports", icon: "flag-outline" },
];

const filterOptions: { id: QueueFilter; key: string }[] = [
  { id: "all", key: "admin.filterAll" },
  { id: "requested", key: "admin.filterRequested" },
  { id: "scheduled", key: "admin.filterScheduled" },
  { id: "completed", key: "admin.filterCompleted" },
];

export default function AdminScreen() {
  const {
    t,
    pick,
    lang,
    toggleLang,
    user,
    consultations,
    articles,
    videos,
    reports,
    assignExpert,
    setContentStatus,
    resolveReport,
  } = useApp();
  const { width } = useWindowDimensions();
  const narrow = width < 1040;
  const tableMode = width > 1180;

  const [section, setSection] = useState<Section>("dashboard");
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [assignTarget, setAssignTarget] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    kind: "article" | "video";
    id: string;
  } | null>(null);

  const requested = consultations.filter((c) => c.status === "requested");
  const todayCalls = consultations.filter(
    (c) => c.slot.day === "today" && c.status === "scheduled",
  );
  const onlineExperts = experts.filter((e) => e.isActive).length;
  const openReports = reports.filter((r) => r.status === "open");
  const reviewContent = useMemo(
    () => [
      ...articles
        .filter((a) => a.status === "in_review")
        .map((a) => ({
          id: a.id,
          kind: "article" as const,
          title: pick(a.title_en, a.title_hi),
          author: pick(a.author_en, a.author_hi),
          publishedAt: a.publishedAt,
        })),
      ...videos
        .filter((v) => v.status === "in_review")
        .map((v) => ({
          id: v.id,
          kind: "video" as const,
          title: pick(v.title_en, v.title_hi),
          author: pick(v.author_en, v.author_hi),
          publishedAt: "",
        })),
    ],
    [articles, videos, pick],
  );

  const assignConsultation = consultations.find((c) => c.id === assignTarget);
  const previewArticle =
    preview?.kind === "article"
      ? articles.find((a) => a.id === preview.id)
      : undefined;
  const previewVideo =
    preview?.kind === "video"
      ? videos.find((v) => v.id === preview.id)
      : undefined;
  const filteredQueue =
    filter === "all"
      ? consultations
      : consultations.filter((c) => c.status === filter);

  const activeExperts = experts.filter((e) => e.isActive);

  const queueTitle =
    section === "consultations" ? t("admin.nav.consultations") : t("admin.queue");

  return (
    <View style={styles.root}>
      <View style={styles.topbar}>
        <View style={styles.topbarInner}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/")}
            style={({ pressed }) => [
              styles.brandRow,
              pressed && { opacity: 0.8 },
              webCursor(),
            ]}>
            <View style={styles.brandMark}>
              <Ionicons name="leaf" size={18} color={colors.greenDeep} />
            </View>
            <View style={{ gap: 0 }}>
              <Text style={styles.brandName}>{t("admin.brand")}</Text>
              {!narrow ? (
                <Text style={styles.brandSub}>{t("admin.brandSub")}</Text>
              ) : null}
            </View>
          </Pressable>

          <View style={styles.topbarActions}>
            <Tag
              label={t("admin.demoTag")}
              icon="flask-outline"
              bg={colors.amberLight}
              color={colors.amber}
            />
            <Pressable
              accessibilityRole="button"
              onPress={toggleLang}
              style={({ pressed }) => [
                styles.langButton,
                pressed && { opacity: 0.75 },
                webCursor(),
              ]}>
              <Ionicons name="language-outline" size={14} color={colors.green} />
              <Text style={styles.langText}>
                {lang === "en" ? "हिंदी" : "English"}
              </Text>
            </Pressable>
            <Button
              label={t("admin.backToApp")}
              variant="secondary"
              size="sm"
              icon="arrow-back"
              onPress={() => router.push("/")}
            />
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.bodyInner}>
          <View style={[styles.layoutRow, narrow && { flexDirection: "column" }]}>
            <View style={[styles.sidebar, narrow && styles.sidebarNarrow]}>
              <View style={styles.roleBox}>
                <Text style={styles.roleLabel}>{t("admin.role")}</Text>
                <Text style={styles.roleName}>{user?.name ?? "Ops team"}</Text>
              </View>

              {narrow ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.navRow}>
                  {navItems.map((item) => (
                    <NavButton
                      key={item.id}
                      item={item}
                      active={section === item.id}
                      onPress={() => setSection(item.id)}
                    />
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.navCol}>
                  {navItems.map((item) => (
                    <NavButton
                      key={item.id}
                      item={item}
                      active={section === item.id}
                      onPress={() => setSection(item.id)}
                      wide
                    />
                  ))}
                </View>
              )}

              {!narrow ? (
                <View style={styles.sidebarFooter}>
                  <Divider />
                  <View style={styles.sidebarNote}>
                    <Ionicons
                      name="information-circle-outline"
                      size={13}
                      color="rgba(255,255,255,0.45)"
                    />
                    <Text style={styles.sidebarNoteText}>
                      {t("admin.previewNote")}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>

            <View style={styles.content}>
              <View style={styles.contentHead}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.contentTitle}>
                    {section === "dashboard"
                      ? t("admin.title")
                      : t(`admin.nav.${section}`)}
                  </Text>
                  <Text style={styles.contentSub}>
                    {section === "dashboard"
                      ? t("admin.subtitle")
                      : t("admin.previewNote")}
                  </Text>
                </View>
                {section === "dashboard" ? (
                  <View style={styles.greetingPill}>
                    <Ionicons
                      name="sunny-outline"
                      size={14}
                      color={colors.amber}
                    />
                    <Text style={styles.greetingText}>
                      {t("admin.greeting")}
                    </Text>
                  </View>
                ) : null}
              </View>

              {section === "dashboard" ? (
                <>
                  <View style={styles.statsGrid}>
                    <StatTile
                      icon="mail-unread-outline"
                      label={t("admin.newRequests")}
                      value={String(requested.length)}
                      sub={t("admin.newRequestsSub")}
                      tint={colors.amberLight}
                      ink={colors.amber}
                    />
                    <StatTile
                      icon="call-outline"
                      label={t("admin.todayCalls")}
                      value={String(todayCalls.length)}
                      sub={t("admin.todayCallsSub")}
                      tint={colors.greenSoft}
                      ink={colors.green}
                    />
                    <StatTile
                      icon="people-outline"
                      label={t("admin.expertsOnline")}
                      value={`${onlineExperts}/${experts.length}`}
                      sub={t("admin.expertsOnlineSub", { n: experts.length })}
                      tint={colors.skyLight}
                      ink={colors.sky}
                    />
                    <StatTile
                      icon="flag-outline"
                      label={t("admin.openReports")}
                      value={String(openReports.length)}
                      sub={t("admin.openReportsSub")}
                      tint={colors.redLight}
                      ink={colors.red}
                    />
                  </View>

                  <QueueCard
                    title={queueTitle}
                    consultations={filteredQueue}
                    filter={filter}
                    setFilter={setFilter}
                    onAssign={setAssignTarget}
                    tableMode={tableMode}
                  />

                  <View style={styles.twoCol}>
                    <ContentReviewCard
                      items={reviewContent}
                      onPreview={(kind, id) => setPreview({ kind, id })}
                      onApprove={(kind, id) =>
                        setContentStatus(kind, id, "published")
                      }
                    />
                    <ReportsCard reports={reports} onResolve={resolveReport} />
                  </View>
                </>
              ) : section === "consultations" ? (
                <QueueCard
                  title={queueTitle}
                  consultations={filteredQueue}
                  filter={filter}
                  setFilter={setFilter}
                  onAssign={setAssignTarget}
                  tableMode={tableMode}
                />
              ) : section === "experts" ? (
                <Card style={styles.panel}>
                  <View style={styles.panelHead}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.panelTitle}>
                        {t("admin.nav.experts")}
                      </Text>
                      <Text style={styles.panelSub}>
                        {t("admin.expertsOnlineSub", { n: experts.length })}
                      </Text>
                    </View>
                    <Tag
                      label={`${onlineExperts} ${t("status.scheduled")}`}
                      bg={colors.greenSoft}
                      color={colors.green}
                    />
                  </View>
                  <View style={styles.expertGrid}>
                    {experts.map((expert) => (
                      <View key={expert.id} style={styles.expertCard}>
                        <View style={styles.expertCardTop}>
                          <Avatar
                            name={expert.name}
                            size={40}
                            tint={expert.tint}
                          />
                          <View style={{ flex: 1, gap: 1 }}>
                            <Text style={styles.expertCardName}>
                              {expert.name}
                            </Text>
                            <Text style={styles.expertCardTitle}>
                              {pick(expert.title_en, expert.title_hi)}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.activeDot,
                              {
                                backgroundColor: expert.isActive
                                  ? colors.green
                                  : colors.lineStrong,
                              },
                            ]}
                          />
                        </View>
                        <View style={styles.expertCardMeta}>
                          <Tag
                            label={`★ ${expert.rating.toFixed(1)}`}
                            bg={colors.amberLight}
                            color={colors.amber}
                          />
                          <Tag
                            label={t("common.years", {
                              n: expert.experienceYears,
                            })}
                          />
                        </View>
                        <Text style={styles.expertCardSpecs}>
                          {expert.specialisations
                            .map((spec) => {
                              const problem = getProblem(spec);
                              return problem
                                ? pick(problem.title_en, problem.title_hi)
                                : spec;
                            })
                            .join(" · ")}
                        </Text>
                        <Text style={styles.expertCardLangs}>
                          {expert.languages
                            .map((code) => (code === "hi" ? "हिंदी" : "English"))
                            .join(" · ")}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Card>
              ) : section === "content" ? (
                <Card style={styles.panel}>
                  <View style={styles.panelHead}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.panelTitle}>
                        {t("admin.nav.content")}
                      </Text>
                      <Text style={styles.panelSub}>
                        {t("admin.contentSub")}
                      </Text>
                    </View>
                    <Tag
                      label={`${reviewContent.length}`}
                      bg={colors.amberLight}
                      color={colors.amber}
                    />
                  </View>
                  {reviewContent.length === 0 ? (
                    <Text style={styles.emptyText}>{t("admin.noContent")}</Text>
                  ) : (
                    <View style={styles.contentList}>
                      {reviewContent.map((item) => (
                        <View key={item.id} style={styles.contentRow}>
                          <View
                            style={[
                              styles.contentIcon,
                              {
                                backgroundColor:
                                  item.kind === "video"
                                    ? colors.skyLight
                                    : colors.greenSoft,
                              },
                            ]}>
                            <Ionicons
                              name={
                                item.kind === "video"
                                  ? "videocam-outline"
                                  : "document-text-outline"
                              }
                              size={17}
                              color={
                                item.kind === "video"
                                  ? colors.sky
                                  : colors.green
                              }
                            />
                          </View>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text
                              style={styles.contentItemTitle}
                              numberOfLines={2}>
                              {item.title}
                            </Text>
                            <Text style={styles.contentMeta}>
                              {item.kind === "video"
                                ? t("admin.video")
                                : t("admin.article")}{" "}
                              · {t("admin.by", { name: item.author })}
                            </Text>
                          </View>
                          <Button
                            label={t("admin.preview")}
                            variant="secondary"
                            size="sm"
                            onPress={() =>
                              setPreview({ kind: item.kind, id: item.id })
                            }
                          />
                          <Button
                            label={t("admin.approve")}
                            size="sm"
                            onPress={() =>
                              setContentStatus(item.kind, item.id, "published")
                            }
                          />
                        </View>
                      ))}
                    </View>
                  )}
                </Card>
              ) : section === "reports" ? (
                <ReportsCard
                  reports={reports}
                  onResolve={resolveReport}
                  wide
                />
              ) : section === "farmers" ? (
                <Card style={styles.panel}>
                  <Text style={styles.panelTitle}>{t("admin.nav.farmers")}</Text>
                  <Text style={styles.panelSub}>{t("admin.previewNote")}</Text>
                  <Divider />
                  <View style={styles.farmerGrid}>
                    {Array.from(
                      new Map(
                        consultations.map((c) => [
                          c.farmerId,
                          {
                            name: c.farmerName,
                            phone: c.phone,
                            district: c.district,
                            state: c.state,
                          },
                        ]),
                      ).values(),
                    ).map((farmer) => (
                      <View key={farmer.phone} style={styles.farmerRow}>
                        <Avatar name={farmer.name} size={36} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.farmerName}>{farmer.name}</Text>
                          <Text style={styles.farmerMeta}>
                            {farmer.district}, {farmer.state}
                          </Text>
                        </View>
                        <Text style={styles.farmerPhone}>{farmer.phone}</Text>
                      </View>
                    ))}
                  </View>
                </Card>
              ) : (
                <Card style={styles.panel}>
                  <View style={styles.soonBox}>
                    <View style={styles.soonIcon}>
                      <Ionicons
                        name={
                          section === "plans"
                            ? "card-outline"
                            : section === "crops"
                              ? "leaf-outline"
                              : "construct-outline"
                        }
                        size={26}
                        color={colors.green}
                      />
                    </View>
                    <Text style={styles.soonTitle}>
                      {t(`admin.nav.${section}`)}
                    </Text>
                    <Text style={styles.soonBody}>{t("admin.sectionSoon")}</Text>
                    <Text style={styles.soonNote}>
                      {t("admin.previewNote")} · {t("home.sample")}
                    </Text>
                  </View>
                </Card>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <ModalSheet
        visible={!!assignConsultation}
        onClose={() => setAssignTarget(null)}
        title={t("admin.assignTitle")}
        subtitle={
          assignConsultation
            ? t("admin.assignSub", {
                farmer: assignConsultation.farmerName,
                crop:
                  getCrop(assignConsultation.cropId)?.name_en ??
                  assignConsultation.cropId,
              })
            : undefined
        }
        maxWidth={540}>
        <View style={{ gap: 8 }}>
          {activeExperts.map((expert) => {
            const current = assignConsultation?.expertId === expert.id;
            return (
              <Pressable
                key={expert.id}
                accessibilityRole="button"
                onPress={() => {
                  if (assignConsultation) {
                    assignExpert(assignConsultation.id, expert.id);
                  }
                  setAssignTarget(null);
                }}
                style={({ pressed }) => [
                  styles.assignRow,
                  current && styles.assignRowCurrent,
                  pressed && { opacity: 0.85 },
                  webCursor(),
                ]}>
                <Avatar name={expert.name} size={38} tint={expert.tint} />
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={styles.assignName}>{expert.name}</Text>
                  <Text style={styles.assignMeta}>
                    {pick(expert.title_en, expert.title_hi)} ·{" "}
                    {expert.specialisations
                      .map((spec) => {
                        const problem = getProblem(spec);
                        return problem
                          ? pick(problem.title_en, problem.title_hi)
                          : spec;
                      })
                      .slice(0, 2)
                      .join(" · ")}
                  </Text>
                </View>
                <View style={styles.assignRating}>
                  <Ionicons name="star" size={10} color={colors.amber} />
                  <Text style={styles.assignRatingText}>
                    {expert.rating.toFixed(1)}
                  </Text>
                </View>
                {current ? (
                  <Tag
                    label={t("admin.current")}
                    bg={colors.greenSoft}
                    color={colors.green}
                  />
                ) : (
                  <Ionicons
                    name="add-circle-outline"
                    size={19}
                    color={colors.green}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </ModalSheet>

      <ModalSheet
        visible={!!preview}
        onClose={() => setPreview(null)}
        title={
          previewArticle
            ? pick(previewArticle.title_en, previewArticle.title_hi)
            : previewVideo
              ? pick(previewVideo.title_en, previewVideo.title_hi)
              : t("admin.content")
        }
        subtitle={
          previewArticle
            ? `${t("admin.article")} · ${t("admin.by", {
                name: pick(previewArticle.author_en, previewArticle.author_hi),
              })}`
            : previewVideo
              ? `${t("admin.video")} · ${t("admin.by", {
                  name: pick(previewVideo.author_en, previewVideo.author_hi),
                })}`
              : undefined
        }
        maxWidth={560}>
        {previewArticle ? (
          <View style={styles.previewBody}>
            <View style={styles.previewHero}>
              <Text style={styles.previewEmoji}>{previewArticle.emoji}</Text>
              <View style={styles.previewTags}>
                {(() => {
                  const problem = getProblem(previewArticle.category);
                  return problem ? (
                    <Tag
                      label={pick(problem.title_en, problem.title_hi)}
                      bg={problem.tint}
                      color={problem.ink}
                    />
                  ) : null;
                })()}
                <Tag
                  label={`${previewArticle.readMins} min`}
                  icon="time-outline"
                />
                <StatusBadge status={previewArticle.status} />
              </View>
            </View>
            <Text style={styles.previewExcerpt}>
              {pick(previewArticle.excerpt_en, previewArticle.excerpt_hi)}
            </Text>
            {(lang === "hi"
              ? previewArticle.body_hi
              : previewArticle.body_en
            ).map((paragraph, index) => (
              <Text key={index} style={styles.previewParagraph}>
                {paragraph}
              </Text>
            ))}
            <View style={styles.previewActions}>
              {previewArticle.status === "in_review" ? (
                <Button
                  label={t("admin.approve")}
                  icon="checkmark-circle-outline"
                  onPress={() => {
                    setContentStatus("article", previewArticle.id, "published");
                    setPreview(null);
                  }}
                />
              ) : null}
              <Button
                label={t("common.close")}
                variant="secondary"
                onPress={() => setPreview(null)}
              />
            </View>
          </View>
        ) : previewVideo ? (
          <View style={styles.previewBody}>
            <View style={styles.previewHero}>
              <Text style={styles.previewEmoji}>{previewVideo.emoji}</Text>
              <View style={styles.previewTags}>
                {(() => {
                  const problem = getProblem(previewVideo.category);
                  return problem ? (
                    <Tag
                      label={pick(problem.title_en, problem.title_hi)}
                      bg={problem.tint}
                      color={problem.ink}
                    />
                  ) : null;
                })()}
                <Tag
                  label={previewVideo.duration}
                  icon="time-outline"
                />
                <StatusBadge status={previewVideo.status} />
              </View>
            </View>
            <View style={styles.previewVideoBox}>
              <View style={styles.previewPlay}>
                <Ionicons name="play" size={20} color={colors.white} />
              </View>
              <Text style={styles.previewVideoNote}>
                {t("learn.videoNote")}
              </Text>
            </View>
            <View style={styles.previewActions}>
              {previewVideo.status === "in_review" ? (
                <Button
                  label={t("admin.approve")}
                  icon="checkmark-circle-outline"
                  onPress={() => {
                    setContentStatus("video", previewVideo.id, "published");
                    setPreview(null);
                  }}
                />
              ) : null}
              <Button
                label={t("common.close")}
                variant="secondary"
                onPress={() => setPreview(null)}
              />
            </View>
          </View>
        ) : null}
      </ModalSheet>
    </View>
  );
}

function NavButton({
  item,
  active,
  onPress,
  wide,
}: {
  item: { id: Section; key: string; icon: keyof typeof Ionicons.glyphMap };
  active: boolean;
  onPress: () => void;
  wide?: boolean;
}) {
  const { t } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.navButton,
        wide && styles.navButtonWide,
        active && styles.navButtonActive,
        pressed && { opacity: 0.8 },
        webCursor(),
      ]}>
      <Ionicons
        name={item.icon}
        size={16}
        color={active ? colors.lime : "rgba(255,255,255,0.55)"}
      />
      <Text style={[styles.navText, active && styles.navTextActive]}>
        {t(item.key)}
      </Text>
    </Pressable>
  );
}

function QueueCard({
  title,
  consultations,
  filter,
  setFilter,
  onAssign,
  tableMode,
}: {
  title: string;
  consultations: Consultation[];
  filter: QueueFilter;
  setFilter: (value: QueueFilter) => void;
  onAssign: (id: string) => void;
  tableMode: boolean;
}) {
  const { t, pick } = useApp();

  return (
    <Card style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.panelTitle}>{title}</Text>
          <Text style={styles.panelSub}>
            {t("admin.queueSub")} ·{" "}
            {t("admin.queueCount", { n: consultations.length })}
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {filterOptions.map((option) => (
          <Chip
            key={option.id}
            label={t(option.key)}
            active={filter === option.id}
            onPress={() => setFilter(option.id)}
            compact
          />
        ))}
      </ScrollView>

      {consultations.length === 0 ? (
        <Text style={styles.emptyText}>{t("admin.emptyQueue")}</Text>
      ) : tableMode ? (
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHead]}>
            <Text style={[styles.th, { flex: 1.35 }]}>
              {t("admin.colFarmer")}
            </Text>
            <Text style={[styles.th, { flex: 1.1 }]}>
              {t("admin.colCrop")}
            </Text>
            <Text style={[styles.th, { flex: 1.2 }]}>
              {t("admin.colExpert")}
            </Text>
            <Text style={[styles.th, { width: 124 }]}>
              {t("admin.colSlot")}
            </Text>
            <Text style={[styles.th, { width: 100 }]}>
              {t("admin.colStatus")}
            </Text>
            <Text style={[styles.th, { width: 112, textAlign: "right" }]}>
              {t("admin.assign")}
            </Text>
          </View>
          {consultations.map((item, index) => {
            const crop = getCrop(item.cropId);
            const problem = getProblem(item.problemId);
            const expert = getExpert(item.expertId);
            return (
              <View
                key={item.id}
                style={[
                  styles.tableRow,
                  index > 0 && styles.tableRowBorder,
                ]}>
                <View style={{ flex: 1.35, gap: 1 }}>
                  <Text style={styles.tdStrong} numberOfLines={1}>
                    {item.farmerName}
                  </Text>
                  <Text style={styles.tdMuted}>
                    {item.district}, {item.state}
                  </Text>
                </View>
                <View style={{ flex: 1.1, gap: 1 }}>
                  <Text style={styles.td} numberOfLines={1}>
                    {crop ? `${crop.emoji} ${pick(crop.name_en, crop.name_hi)}` : "—"}
                  </Text>
                  <Text style={styles.tdMuted} numberOfLines={1}>
                    {problem
                      ? pick(problem.title_en, problem.title_hi)
                      : "—"}
                  </Text>
                </View>
                <View style={{ flex: 1.2, gap: 1 }}>
                  <Text style={styles.td} numberOfLines={1}>
                    {expert ? expert.name : t("admin.unassigned")}
                  </Text>
                  {expert ? (
                    <Text style={styles.tdMuted} numberOfLines={1}>
                      {pick(expert.title_en, expert.title_hi)}
                    </Text>
                  ) : null}
                </View>
                <View style={{ width: 124, gap: 1 }}>
                  <Text style={styles.td}>
                    {t(
                      item.slot.day === "today"
                        ? "common.today"
                        : "common.tomorrow",
                    )}
                  </Text>
                  <Text style={styles.tdMuted}>{item.slot.time}</Text>
                </View>
                <View style={{ width: 100 }}>
                  <StatusBadge status={item.status} />
                </View>
                <View style={{ width: 112, alignItems: "flex-end" }}>
                  <Button
                    label={expert ? t("admin.changeExpert") : t("admin.assign")}
                    variant={expert ? "secondary" : "primary"}
                    size="sm"
                    onPress={() => onAssign(item.id)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.queueList}>
          {consultations.map((item) => {
            const crop = getCrop(item.cropId);
            const problem = getProblem(item.problemId);
            const expert = getExpert(item.expertId);
            return (
              <View key={item.id} style={styles.queueItem}>
                <View style={styles.queueItemTop}>
                  <View style={styles.queueCrop}>
                    <Text style={styles.queueCropEmoji}>
                      {crop?.emoji ?? "🌱"}
                    </Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.tdStrong}>{item.farmerName}</Text>
                    <Text style={styles.tdMuted}>
                      {crop ? pick(crop.name_en, crop.name_hi) : "—"} ·{" "}
                      {problem ? pick(problem.title_en, problem.title_hi) : "—"}
                    </Text>
                  </View>
                  <StatusBadge status={item.status} />
                </View>
                <View style={styles.queueMetaRow}>
                  <View style={styles.queueMetaItem}>
                    <Ionicons
                      name="person-outline"
                      size={12}
                      color={colors.muted}
                    />
                    <Text style={styles.tdMuted}>
                      {expert ? expert.name : t("admin.unassigned")}
                    </Text>
                  </View>
                  <View style={styles.queueMetaItem}>
                    <Ionicons
                      name="time-outline"
                      size={12}
                      color={colors.muted}
                    />
                    <Text style={styles.tdMuted}>
                      {t(
                        item.slot.day === "today"
                          ? "common.today"
                          : "common.tomorrow",
                      )}{" "}
                      · {item.slot.time}
                    </Text>
                  </View>
                  <Button
                    label={expert ? t("admin.changeExpert") : t("admin.assign")}
                    variant={expert ? "secondary" : "primary"}
                    size="sm"
                    onPress={() => onAssign(item.id)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

function ContentReviewCard({
  items,
  onPreview,
  onApprove,
}: {
  items: {
    id: string;
    kind: "article" | "video";
    title: string;
    author: string;
  }[];
  onPreview: (kind: "article" | "video", id: string) => void;
  onApprove: (kind: "article" | "video", id: string) => void;
}) {
  const { t } = useApp();
  return (
    <Card style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.panelTitle}>{t("admin.content")}</Text>
          <Text style={styles.panelSub}>{t("admin.contentSub")}</Text>
        </View>
        <Tag
          label={String(items.length)}
          bg={colors.amberLight}
          color={colors.amber}
        />
      </View>
      {items.length === 0 ? (
        <Text style={styles.emptyText}>{t("admin.noContent")}</Text>
      ) : (
        <View style={styles.reviewList}>
          {items.map((item) => (
            <View key={`${item.kind}-${item.id}`} style={styles.reviewRow}>
              <View
                style={[
                  styles.contentIcon,
                  {
                    backgroundColor:
                      item.kind === "video"
                        ? colors.skyLight
                        : colors.greenSoft,
                  },
                ]}>
                <Ionicons
                  name={
                    item.kind === "video"
                      ? "videocam-outline"
                      : "document-text-outline"
                  }
                  size={16}
                  color={item.kind === "video" ? colors.sky : colors.green}
                />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.contentItemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.contentMeta}>
                  {t("admin.by", { name: item.author })}
                </Text>
              </View>
              <Button
                label={t("admin.preview")}
                variant="secondary"
                size="sm"
                onPress={() => onPreview(item.kind, item.id)}
              />
              <Button
                label={t("admin.approve")}
                size="sm"
                onPress={() => onApprove(item.kind, item.id)}
              />
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

function ReportsCard({
  reports,
  onResolve,
  wide,
}: {
  reports: { id: string; type_en: string; type_hi: string; detail_en: string; detail_hi: string; reporter_en: string; reporter_hi: string; status: "open" | "resolved"; createdAt: string }[];
  onResolve: (id: string) => void;
  wide?: boolean;
}) {
  const { t, pick } = useApp();
  const openReports = reports.filter((r) => r.status === "open");
  const shown = wide ? reports : openReports;

  return (
    <Card style={[styles.panel, wide && styles.panelWide]}>
      <View style={styles.panelHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.panelTitle}>{t("admin.reports")}</Text>
          <Text style={styles.panelSub}>{t("admin.reportsSub")}</Text>
        </View>
        <Tag
          label={`${openReports.length} ${t("status.open")}`}
          bg={colors.redLight}
          color={colors.red}
        />
      </View>
      {shown.length === 0 ? (
        <Text style={styles.emptyText}>{t("admin.previewNote")}</Text>
      ) : (
        <View style={styles.reportList}>
          {shown.map((report) => (
            <View key={report.id} style={styles.reportRow}>
              <View style={styles.reportTop}>
                <StatusBadge status={report.status} />
                <Text style={styles.reportReporter}>
                  {pick(report.reporter_en, report.reporter_hi)}
                </Text>
              </View>
              <Text style={styles.reportTitle}>
                {pick(report.type_en, report.type_hi)}
              </Text>
              <Text style={styles.reportDetail}>
                {pick(report.detail_en, report.detail_hi)}
              </Text>
              {report.status === "open" ? (
                <Button
                  label={t("admin.resolve")}
                  variant="secondary"
                  size="sm"
                  icon="checkmark-circle-outline"
                  onPress={() => onResolve(report.id)}
                />
              ) : null}
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#eef0e6",
  },
  topbar: {
    backgroundColor: colors.greenDeep,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  topbarInner: {
    width: "100%",
    maxWidth: layout.maxWidth + 80,
    alignSelf: "center",
    paddingHorizontal: layout.pad,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    flexWrap: "wrap",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: -0.2,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.5)",
  },
  topbarActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  langButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  langText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.lime,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    flexGrow: 1,
    paddingVertical: 20,
  },
  bodyInner: {
    width: "100%",
    maxWidth: layout.maxWidth + 80,
    alignSelf: "center",
    paddingHorizontal: layout.pad,
  },
  layoutRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 18,
  },
  sidebar: {
    width: 210,
    flexShrink: 0,
    backgroundColor: colors.greenDeep,
    borderRadius: radius.lg,
    padding: 14,
    gap: 14,
    ...cardShadow,
  },
  sidebarNarrow: {
    width: "100%",
    gap: 10,
    padding: 10,
  },
  roleBox: {
    paddingHorizontal: 6,
    paddingTop: 4,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    gap: 2,
  },
  roleLabel: {
    ...type.eyebrow,
    fontSize: 8.5,
    color: "rgba(255,255,255,0.42)",
  },
  roleName: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },
  navCol: {
    gap: 4,
  },
  navRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 2,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  navButtonWide: {
    borderColor: "transparent",
  },
  navButtonActive: {
    backgroundColor: "rgba(190,242,100,0.12)",
    borderColor: "rgba(190,242,100,0.24)",
  },
  navText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.6)",
  },
  navTextActive: {
    color: colors.white,
    fontWeight: "800",
  },
  sidebarFooter: {
    marginTop: "auto",
    gap: 12,
  },
  sidebarNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  sidebarNoteText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 15,
    color: "rgba(255,255,255,0.45)",
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 16,
  },
  contentHead: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 2,
  },
  contentTitle: {
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.ink,
  },
  contentSub: {
    fontSize: 12,
    color: colors.muted,
  },
  greetingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  greetingText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.inkSoft,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  panel: {
    gap: 12,
  },
  panelWide: {
    minHeight: 200,
  },
  panelHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  panelTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: colors.ink,
  },
  panelSub: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
  },
  filterRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 2,
  },
  emptyText: {
    fontSize: 12.5,
    color: colors.muted,
    paddingVertical: 18,
    textAlign: "center",
  },
  table: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tableHead: {
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingVertical: 8,
  },
  tableRowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  th: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.muted,
  },
  td: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
  },
  tdStrong: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
  },
  tdMuted: {
    fontSize: 10.5,
    color: colors.muted,
  },
  queueList: {
    gap: 9,
  },
  queueItem: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    gap: 9,
  },
  queueItemTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  queueCrop: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  queueCropEmoji: {
    fontSize: 17,
  },
  queueMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
  },
  queueMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  twoCol: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 14,
  },
  contentList: {
    gap: 8,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 11,
  },
  contentIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  contentItemTitle: {
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: "700",
    color: colors.ink,
  },
  contentMeta: {
    fontSize: 10.5,
    color: colors.muted,
  },
  reviewList: {
    gap: 8,
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 10,
  },
  reportList: {
    gap: 10,
  },
  reportRow: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    gap: 6,
  },
  reportTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  reportReporter: {
    fontSize: 10.5,
    color: colors.muted,
  },
  reportTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
  },
  reportDetail: {
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.inkSoft,
    marginBottom: 3,
  },
  soonBox: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 48,
    paddingHorizontal: 22,
  },
  soonIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  soonTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
  },
  soonBody: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 380,
  },
  soonNote: {
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 4,
  },
  expertGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  expertCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 140,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    gap: 8,
  },
  expertCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  expertCardName: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
  },
  expertCardTitle: {
    fontSize: 10.5,
    color: colors.muted,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  expertCardMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  expertCardSpecs: {
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.inkSoft,
  },
  expertCardLangs: {
    fontSize: 10,
    color: colors.muted,
  },
  farmerGrid: {
    gap: 8,
  },
  farmerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 10,
  },
  farmerName: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
  },
  farmerMeta: {
    fontSize: 10.5,
    color: colors.muted,
  },
  farmerPhone: {
    fontSize: 10.5,
    fontWeight: "700",
    color: colors.inkSoft,
  },
  assignRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 10,
  },
  assignRowCurrent: {
    borderColor: colors.green,
    backgroundColor: colors.greenSoft,
  },
  assignName: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.ink,
  },
  assignMeta: {
    fontSize: 10,
    color: colors.muted,
  },
  assignRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  assignRatingText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: colors.amber,
  },
  previewBody: {
    gap: 14,
  },
  previewHero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 2,
  },
  previewEmoji: {
    fontSize: 26,
  },
  previewTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  previewExcerpt: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  previewParagraph: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
    marginBottom: 6,
  },
  previewActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  previewVideoBox: {
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
  },
  previewPlay: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  previewVideoNote: {
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.inkSoft,
    textAlign: "center",
  },
});
