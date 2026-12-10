import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  demoUser,
  matchExpert,
  seedArticles,
  seedConsultations,
  seedReports,
  seedVideos,
} from "@/data/seed";
import type {
  Article,
  BookingDraft,
  Consultation,
  ContentStatus,
  DaySlot,
  Lang,
  Report,
  User,
  Video,
} from "@/data/types";
import { translate } from "@/lib/i18n";
import { cardShadow, colors, radius } from "@/lib/theme";

const STORAGE_KEY = "kmp-demo-v1";

const emptyDraft: BookingDraft = {
  photos: 0,
  sownOn: "",
  note: "",
  areaBigha: "",
};

interface PersistedState {
  lang: Lang;
  user: User | null;
  consultations: Consultation[];
  articles: Article[];
  videos: Video[];
  reports: Report[];
}

interface AppValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  pick: (en: string, hi: string) => string;
  user: User | null;
  login: (phoneDigits: string, name?: string) => User;
  logout: () => void;
  deleteAccount: () => void;
  consultations: Consultation[];
  draft: BookingDraft;
  startBooking: (patch?: Partial<BookingDraft>) => void;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  resetDraft: () => void;
  confirmBooking: (slot?: DaySlot) => Consultation | null;
  assignExpert: (consultationId: string, expertId: string) => void;
  cancelConsultation: (consultationId: string) => void;
  articles: Article[];
  videos: Video[];
  reports: Report[];
  setContentStatus: (
    kind: "article" | "video",
    id: string,
    status: ContentStatus,
  ) => void;
  resolveReport: (reportId: string) => void;
  resetDemo: () => void;
  notify: (message: string) => void;
}

const AppContext = createContext<AppValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [lang, setLangState] = useState<Lang>("en");
  const [user, setUser] = useState<User | null>(demoUser);
  const [consultations, setConsultations] = useState<Consultation[]>(
    seedConsultations,
  );
  const [articles, setArticles] = useState<Article[]>(seedArticles);
  const [videos, setVideos] = useState<Video[]>(seedVideos);
  const [reports, setReports] = useState<Report[]>(seedReports);
  const [draft, setDraft] = useState<BookingDraft>(emptyDraft);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    null,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw || cancelled) return;
        const saved = JSON.parse(raw) as Partial<PersistedState>;
        if (saved.lang === "en" || saved.lang === "hi") {
          setLangState(saved.lang);
        }
        if (saved.user !== undefined) setUser(saved.user);
        if (Array.isArray(saved.consultations)) {
          setConsultations(saved.consultations);
        }
        if (Array.isArray(saved.articles)) setArticles(saved.articles);
        if (Array.isArray(saved.videos)) setVideos(saved.videos);
        if (Array.isArray(saved.reports)) setReports(saved.reports);
      } catch {
        // Corrupt demo storage: keep the seeded state.
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistedState = {
      lang,
      user,
      consultations,
      articles,
      videos,
      reports,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Storage is best-effort in the demo.
    });
  }, [hydrated, lang, user, consultations, articles, videos, reports]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(lang, key, vars),
    [lang],
  );

  const pick = useCallback(
    (en: string, hi: string) => (lang === "hi" ? hi : en),
    [lang],
  );

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((current) => (current === "en" ? "hi" : "en"));
  }, []);

  const login = useCallback(
    (phoneDigits: string, name?: string) => {
      const digits = phoneDigits.replace(/\D/g, "").slice(-10);
      const formatted = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
      const nextUser: User = {
        ...demoUser,
        name: name?.trim() || demoUser.name,
        phone: formatted,
        language: lang,
      };
      setUser(nextUser);
      return nextUser;
    },
    [lang],
  );

  const logout = useCallback(() => {
    setUser(null);
    notify(translate(lang, "toast.loggedOut"));
  }, [lang, notify]);

  const deleteAccount = useCallback(() => {
    setConsultations((current) =>
      current.filter((item) => item.farmerId !== user?.id),
    );
    setUser(null);
    notify(translate(lang, "toast.deleted"));
  }, [lang, notify, user?.id]);

  const startBooking = useCallback((patch?: Partial<BookingDraft>) => {
    setDraft({ ...emptyDraft, ...patch });
  }, []);

  const updateDraft = useCallback((patch: Partial<BookingDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(emptyDraft);
  }, []);

  const confirmBooking = useCallback(
    (slotOverride?: DaySlot): Consultation | null => {
      const slot = slotOverride ?? draft.slot;
      if (!user || !draft.cropId || !draft.problemId || !slot) {
        return null;
      }
      const expert = matchExpert(draft.cropId, draft.problemId);
      const consultation: Consultation = {
        id: `c-${Date.now()}`,
        farmerId: user.id,
        farmerName: user.name,
        phone: user.phone,
        district: user.district,
        state: user.state,
        expertId: expert.id,
        cropId: draft.cropId,
        problemId: draft.problemId,
        photos: draft.photos,
        note: draft.note.trim(),
        sownOn: draft.sownOn.trim(),
        areaBigha: draft.areaBigha.trim(),
        slot,
        status: "scheduled",
        createdAt: new Date().toISOString(),
      };
      setConsultations((current) => [consultation, ...current]);
      setDraft(emptyDraft);
      return consultation;
    },
    [draft, user],
  );

  const assignExpert = useCallback(
    (consultationId: string, expertId: string) => {
      setConsultations((current) =>
        current.map((item) =>
          item.id === consultationId
            ? {
                ...item,
                expertId,
                status:
                  item.status === "requested" ? "scheduled" : item.status,
              }
            : item,
        ),
      );
      notify(translate(lang, "admin.assignedToast"));
    },
    [lang, notify],
  );

  const cancelConsultation = useCallback(
    (consultationId: string) => {
      setConsultations((current) =>
        current.map((item) =>
          item.id === consultationId
            ? { ...item, status: "cancelled" }
            : item,
        ),
      );
      notify(translate(lang, "toast.cancelled"));
    },
    [lang, notify],
  );

  const setContentStatus = useCallback(
    (kind: "article" | "video", id: string, status: ContentStatus) => {
      if (kind === "article") {
        setArticles((current) =>
          current.map((item) => (item.id === id ? { ...item, status } : item)),
        );
      } else {
        setVideos((current) =>
          current.map((item) => (item.id === id ? { ...item, status } : item)),
        );
      }
      if (status === "published") {
        notify(translate(lang, "admin.publishedToast"));
      }
    },
    [lang, notify],
  );

  const resolveReport = useCallback(
    (reportId: string) => {
      setReports((current) =>
        current.map((item) =>
          item.id === reportId ? { ...item, status: "resolved" } : item,
        ),
      );
      notify(translate(lang, "admin.resolvedToast"));
    },
    [lang, notify],
  );

  const resetDemo = useCallback(() => {
    setConsultations(seedConsultations);
    setArticles(seedArticles);
    setVideos(seedVideos);
    setReports(seedReports);
    setUser(demoUser);
    setDraft(emptyDraft);
    notify(translate(lang, "toast.reset"));
  }, [lang, notify]);

  const value = useMemo<AppValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t,
      pick,
      user,
      login,
      logout,
      deleteAccount,
      consultations,
      draft,
      startBooking,
      updateDraft,
      resetDraft,
      confirmBooking,
      assignExpert,
      cancelConsultation,
      articles,
      videos,
      reports,
      setContentStatus,
      resolveReport,
      resetDemo,
      notify,
    }),
    [
      lang,
      setLang,
      toggleLang,
      t,
      pick,
      user,
      login,
      logout,
      deleteAccount,
      consultations,
      draft,
      startBooking,
      updateDraft,
      resetDraft,
      confirmBooking,
      assignExpert,
      cancelConsultation,
      articles,
      videos,
      reports,
      setContentStatus,
      resolveReport,
      resetDemo,
      notify,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        {toast ? (
          <View style={styles.toastWrap} pointerEvents="none">
            <View style={styles.toast}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={colors.lime}
              />
              <Text style={styles.toastText}>{toast.message}</Text>
            </View>
          </View>
        ) : null}
      </View>
    </AppContext.Provider>
  );
}

export function useApp(): AppValue {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return value;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastWrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    alignItems: "center",
    zIndex: 1000,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: 520,
    backgroundColor: colors.greenDeep,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: radius.pill,
    ...cardShadow,
  },
  toastText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
  },
});
