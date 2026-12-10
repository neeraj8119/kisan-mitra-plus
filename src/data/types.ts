export type Lang = "en" | "hi";

export type Role = "farmer" | "expert" | "seller" | "admin";

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: Role;
  language: Lang;
  state: string;
  district: string;
  location: GeoPoint;
  crops: string[];
  contactConsent: boolean;
  isDeleted?: boolean;
}

export interface Crop {
  id: string;
  name_en: string;
  name_hi: string;
  emoji: string;
  season_en: string;
  season_hi: string;
}

export type ProblemType =
  | "disease"
  | "pest"
  | "nutrition"
  | "weather"
  | "organic"
  | "soil";

export interface ProblemCategory {
  id: string;
  type: ProblemType;
  title_en: string;
  title_hi: string;
  emoji: string;
  description_en: string;
  description_hi: string;
  tint: string;
  ink: string;
}

export interface DaySlot {
  day: "today" | "tomorrow";
  time: string;
}

export interface Expert {
  id: string;
  name: string;
  title_en: string;
  title_hi: string;
  specialisations: ProblemType[];
  crops: string[];
  languages: Lang[];
  experienceYears: number;
  rating: number;
  isActive: boolean;
  tint: string;
}

export type ConsultationStatus =
  | "requested"
  | "scheduled"
  | "completed"
  | "cancelled";

export interface Consultation {
  id: string;
  farmerId: string;
  farmerName: string;
  phone: string;
  district: string;
  state: string;
  expertId?: string;
  cropId: string;
  problemId: string;
  photos: number;
  note: string;
  sownOn?: string;
  areaBigha?: string;
  slot: DaySlot;
  status: ConsultationStatus;
  callNotes?: string;
  rating?: number;
  createdAt: string;
}

export interface Plan {
  id: string;
  duration: string;
  callsIncluded: number;
}

export type ContentStatus = "draft" | "in_review" | "published";

export interface Article {
  id: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  body_en: string[];
  body_hi: string[];
  category: ProblemType;
  cropId?: string;
  readMins: number;
  author_en: string;
  author_hi: string;
  emoji: string;
  gradient: [string, string];
  status: ContentStatus;
  publishedAt: string;
}

export interface Video {
  id: string;
  title_en: string;
  title_hi: string;
  category: ProblemType;
  cropId?: string;
  duration: string;
  author_en: string;
  author_hi: string;
  emoji: string;
  gradient: [string, string];
  videoUrl: string;
  status: ContentStatus;
}

export type ReportStatus = "open" | "resolved";

export interface Report {
  id: string;
  type_en: string;
  type_hi: string;
  detail_en: string;
  detail_hi: string;
  reporter_en: string;
  reporter_hi: string;
  status: ReportStatus;
  createdAt: string;
}

export interface BookingDraft {
  cropId?: string;
  problemId?: string;
  photos: number;
  sownOn: string;
  note: string;
  areaBigha: string;
  slot?: DaySlot;
}

export type SubscriptionStatus = "active" | "expired" | "cancelled";

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  startAt: string;
  endAt: string;
  status: SubscriptionStatus;
}
