import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PageShell } from "@/components/app-shell";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ModalSheet,
  SectionHeading,
  Tag,
} from "@/components/ui";
import { getCrop, problems } from "@/data/seed";
import type { Article, ProblemType, Video } from "@/data/types";
import { useApp } from "@/store/app-store";
import {
  cardShadow,
  colors,
  radius,
  type,
  webCursor,
} from "@/lib/theme";

type FilterKind = "all" | "videos" | "articles";
type Selected =
  | { kind: "article"; id: string }
  | { kind: "video"; id: string }
  | null;

function parseOpen(open?: string): Selected {
  if (!open) return null;
  const [kind, ...rest] = open.split("-");
  const id = rest.join("-");
  if (!id) return null;
  if (kind === "article") return { kind: "article", id };
  if (kind === "video") return { kind: "video", id };
  return null;
}

export default function LearnScreen() {
  const { t, pick, articles, videos } = useApp();
  const params = useLocalSearchParams<{ open?: string }>();
  const [kind, setKind] = useState<FilterKind>("all");
  const [category, setCategory] = useState<"all" | ProblemType>("all");
  const [selection, setSelection] = useState<{
    source: string | undefined;
    value: Selected;
  }>(() => ({
    source: params.open,
    value: parseOpen(params.open),
  }));

  const selected =
    selection.source === params.open
      ? selection.value
      : parseOpen(params.open);

  const setSelected = (value: Selected) => {
    setSelection({ source: params.open, value });
  };

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === "published"),
    [articles],
  );
  const publishedVideos = useMemo(
    () => videos.filter((v) => v.status === "published"),
    [videos],
  );

  const matchArticle = (a: Article) =>
    (category === "all" || a.category === category) &&
    kind !== "videos";
  const matchVideo = (v: Video) =>
    (category === "all" || v.category === category) && kind !== "articles";

  const filteredArticles = publishedArticles.filter(matchArticle);
  const filteredVideos = publishedVideos.filter(matchVideo);
  const total = filteredArticles.length + filteredVideos.length;

  const article = selected?.kind === "article"
    ? publishedArticles.find((a) => a.id === selected.id)
    : undefined;
  const video = selected?.kind === "video"
    ? publishedVideos.find((v) => v.id === selected.id)
    : undefined;

  const clearFilters = () => {
    setKind("all");
    setCategory("all");
  };

  return (
    <PageShell>
      <View style={styles.heading}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={styles.title}>{t("learn.title")}</Text>
          <Text style={styles.subtitle}>{t("learn.subtitle")}</Text>
        </View>
        <Tag
          label={t("common.sampleData")}
          icon="flask-outline"
          bg={colors.amberLight}
          color={colors.amber}
        />
      </View>

      <View style={styles.filterBar}>
        <View style={styles.kindRow}>
          {(
            [
              { id: "all", label: t("learn.all"), icon: "grid-outline" },
              { id: "videos", label: t("learn.videos"), icon: "play-circle-outline" },
              { id: "articles", label: t("learn.articles"), icon: "document-text-outline" },
            ] as const
          ).map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={kind === item.id}
              onPress={() => setKind(item.id)}
            />
          ))}
        </View>

        <View style={styles.categoryRow}>
          <Chip
            label={t("learn.allCategories")}
            active={category === "all"}
            onPress={() => setCategory("all")}
            compact
          />
          {problems.map((problem) => (
            <Chip
              key={problem.id}
              label={`${problem.emoji} ${pick(problem.title_en, problem.title_hi)}`}
              active={category === problem.type}
              onPress={() => setCategory(problem.type)}
              compact
            />
          ))}
        </View>
      </View>

      {total === 0 ? (
        <Card>
          <EmptyState
            icon="search-outline"
            title={t("learn.empty")}
            body={t("learn.subtitle")}
            action={
              <Button
                label={t("learn.clear")}
                variant="secondary"
                onPress={clearFilters}
              />
            }
          />
        </Card>
      ) : null}

      {filteredVideos.length > 0 ? (
        <View style={styles.section}>
          <SectionHeading
            title={t("learn.sectionVideos")}
            subtitle={t("learn.countVideos", { n: filteredVideos.length })}
          />
          <View style={styles.videoGrid}>
            {filteredVideos.map((item) => (
              <VideoTile
                key={item.id}
                video={item}
                onOpen={() => setSelected({ kind: "video", id: item.id })}
              />
            ))}
          </View>
        </View>
      ) : null}

      {filteredArticles.length > 0 ? (
        <View style={styles.section}>
          <SectionHeading
            title={t("learn.sectionArticles")}
            subtitle={t("learn.countArticles", { n: filteredArticles.length })}
          />
          <View style={styles.articleGrid}>
            {filteredArticles.map((item) => (
              <ArticleTile
                key={item.id}
                article={item}
                onOpen={() => setSelected({ kind: "article", id: item.id })}
              />
            ))}
          </View>
        </View>
      ) : null}

      <ModalSheet
        visible={!!selected}
        onClose={() => setSelected(null)}
        title={
          article
            ? pick(article.title_en, article.title_hi)
            : video
              ? pick(video.title_en, video.title_hi)
              : ""
        }
        subtitle={
          article
            ? `${t("common.article")} · ${t("common.minRead", { n: article.readMins })}`
            : video
              ? `${t("common.video")} · ${video.duration}`
              : undefined
        }
        maxWidth={620}>
        {article ? (
          <ArticleDetail article={article} />
        ) : video ? (
          <VideoDetail video={video} />
        ) : null}
      </ModalSheet>
    </PageShell>
  );
}

function VideoTile({ video, onOpen }: { video: Video; onOpen: () => void }) {
  const { t, pick } = useApp();
  const crop = getCrop(video.cropId);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pick(video.title_en, video.title_hi)}
      onPress={onOpen}
      style={({ pressed }) => [
        styles.videoCard,
        pressed && { transform: [{ translateY: -2 }] },
        webCursor(),
      ]}>
      <LinearGradient
        colors={video.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.videoThumb}>
        <Text style={styles.videoEmoji}>{video.emoji}</Text>
        <View style={styles.videoPlay}>
          <Ionicons name="play" size={22} color={colors.greenDeep} />
        </View>
        <View style={styles.videoDuration}>
          <Text style={styles.videoDurationText}>{video.duration}</Text>
        </View>
      </LinearGradient>
      <View style={styles.videoBody}>
        <View style={styles.tileTags}>
          <Tag label={pick(video.author_en, video.author_hi)} />
          {crop ? (
            <Tag
              label={`${crop.emoji} ${pick(crop.name_en, crop.name_hi)}`}
              bg={colors.bgAlt}
              color={colors.inkSoft}
            />
          ) : null}
        </View>
        <Text style={styles.videoTitle}>
          {pick(video.title_en, video.title_hi)}
        </Text>
        <View style={styles.watchRow}>
          <Text style={styles.watchText}>{t("learn.watch")}</Text>
          <Ionicons name="arrow-forward" size={13} color={colors.green} />
        </View>
      </View>
    </Pressable>
  );
}

function ArticleTile({
  article,
  onOpen,
}: {
  article: Article;
  onOpen: () => void;
}) {
  const { t, pick } = useApp();
  const crop = getCrop(article.cropId);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pick(article.title_en, article.title_hi)}
      onPress={onOpen}
      style={({ pressed }) => [
        styles.articleCard,
        pressed && { transform: [{ translateY: -2 }] },
        webCursor(),
      ]}>
      <View style={styles.articleTop}>
        <LinearGradient
          colors={article.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.articleIcon}>
          <Text style={styles.articleEmoji}>{article.emoji}</Text>
        </LinearGradient>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.tileTags}>
            <Tag label={t("common.article")} />
            <Tag
              label={t("common.minRead", { n: article.readMins })}
              bg={colors.amberLight}
              color={colors.amber}
            />
            {crop ? (
              <Tag
                label={`${crop.emoji} ${pick(crop.name_en, crop.name_hi)}`}
                bg={colors.bgAlt}
                color={colors.inkSoft}
              />
            ) : null}
          </View>
          <Text style={styles.articleTitle}>
            {pick(article.title_en, article.title_hi)}
          </Text>
        </View>
      </View>
      <Text style={styles.articleExcerpt} numberOfLines={3}>
        {pick(article.excerpt_en, article.excerpt_hi)}
      </Text>
      <View style={styles.articleFooter}>
        <Text style={styles.articleBy}>
          {t("learn.by", {
            name: pick(article.author_en, article.author_hi),
          })}
        </Text>
        <View style={styles.readRow}>
          <Text style={styles.readText}>{t("learn.read")}</Text>
          <Ionicons name="arrow-forward" size={13} color={colors.green} />
        </View>
      </View>
    </Pressable>
  );
}

function ArticleDetail({ article }: { article: Article }) {
  const { t, pick } = useApp();
  const body = pick(article.body_en.join("\n\n"), article.body_hi.join("\n\n"));
  const crop = getCrop(article.cropId);
  return (
    <View style={{ gap: 14 }}>
      <LinearGradient
        colors={article.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.detailHero}>
        <Text style={styles.detailEmoji}>{article.emoji}</Text>
        <View style={styles.detailTags}>
          <Tag
            label={t("common.article")}
            bg="rgba(255,255,255,0.16)"
            color="#fff"
          />
          <Tag
            label={t("common.minRead", { n: article.readMins })}
            bg="rgba(255,255,255,0.16)"
            color="#fff"
          />
          {crop ? (
            <Tag
              label={`${crop.emoji} ${pick(crop.name_en, crop.name_hi)}`}
              bg="rgba(255,255,255,0.16)"
              color="#fff"
            />
          ) : null}
        </View>
      </LinearGradient>

      <View style={{ gap: 4 }}>
        <Text style={styles.detailAuthor}>
          {t("learn.by", {
            name: pick(article.author_en, article.author_hi),
          })}
        </Text>
        <Text style={styles.detailDate}>
          {t("learn.publishedOn", { date: article.publishedAt })}
        </Text>
      </View>

      <Text style={styles.detailBody}>{body}</Text>

      <View style={styles.detailNote}>
        <Ionicons
          name="information-circle-outline"
          size={15}
          color={colors.muted}
        />
        <Text style={styles.detailNoteText}>{t("learn.articleNote")}</Text>
      </View>
    </View>
  );
}

function VideoDetail({ video }: { video: Video }) {
  const { t, pick } = useApp();
  return (
    <View style={{ gap: 14 }}>
      <LinearGradient
        colors={video.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.detailPlayer}>
        <Text style={styles.detailEmoji}>{video.emoji}</Text>
        <View style={styles.playerButton}>
          <Ionicons name="play" size={28} color={colors.greenDeep} />
        </View>
        <View style={styles.playerDuration}>
          <Text style={styles.videoDurationText}>{video.duration}</Text>
        </View>
      </LinearGradient>

      <View style={{ gap: 4 }}>
        <Text style={styles.detailAuthor}>
          {t("learn.by", {
            name: pick(video.author_en, video.author_hi),
          })}
        </Text>
        <Text style={styles.detailDate}>
          {video.status === "published"
            ? t("common.sampleData")
            : t("status.requested")}
        </Text>
      </View>

      <View style={styles.detailNote}>
        <Ionicons
          name="videocam-off-outline"
          size={16}
          color={colors.muted}
        />
        <Text style={styles.detailNoteText}>{t("learn.videoNote")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 16,
    marginBottom: 20,
    flexWrap: "wrap",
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
  filterBar: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 14,
    gap: 12,
    marginBottom: 8,
  },
  kindRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
  },
  section: {
    marginTop: 26,
  },
  videoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  videoCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 140,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    overflow: "hidden",
    ...cardShadow,
  },
  videoThumb: {
    height: 122,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  videoEmoji: {
    fontSize: 40,
    opacity: 0.85,
  },
  videoPlay: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  videoDuration: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(6,40,19,0.62)",
    borderRadius: radius.xs,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  videoDurationText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#fff",
  },
  videoBody: {
    padding: 14,
    gap: 8,
  },
  tileTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  videoTitle: {
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: "800",
    color: colors.ink,
    minHeight: 40,
  },
  watchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  watchText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.green,
  },
  articleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  articleCard: {
    flexGrow: 1,
    flexBasis: "46%",
    minWidth: 290,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
    ...cardShadow,
  },
  articleTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },
  articleIcon: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  articleEmoji: {
    fontSize: 25,
  },
  articleTitle: {
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: "800",
    color: colors.ink,
  },
  articleExcerpt: {
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
  },
  articleFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  articleBy: {
    flex: 1,
    fontSize: 10.5,
    color: colors.muted,
  },
  readRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.green,
  },
  detailHero: {
    height: 122,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  detailPlayer: {
    height: 176,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  detailEmoji: {
    fontSize: 44,
  },
  detailTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
  },
  playerButton: {
    position: "absolute",
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  playerDuration: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(6,40,19,0.62)",
    borderRadius: radius.xs,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  detailAuthor: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
  },
  detailDate: {
    fontSize: 11,
    color: colors.muted,
  },
  detailBody: {
    fontSize: 14,
    lineHeight: 23,
    color: colors.inkSoft,
  },
  detailNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.sm,
    padding: 11,
  },
  detailNoteText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.muted,
  },
});
