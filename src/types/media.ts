export type Language = 'sw' | 'en';

export type AdminRole = 'super_admin' | 'admin' | 'editor' | 'media_manager';

export type PublishStatus = 'published' | 'draft';

export type BookingServiceCategory =
  | 'Video Production'
  | 'Photography'
  | 'Live Streaming'
  | 'Graphic Design'
  | 'Media Production'
  | 'Other';

export type BookingStatus = 'new' | 'in_review' | 'confirmed' | 'completed' | 'cancelled';

export interface Administrator {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoItem {
  id: string;
  titleSw: string;
  titleEn: string;
  descriptionSw?: string;
  descriptionEn?: string;
  category: string;
  youtubeUrl: string;
  videoSourceType: 'youtube' | 'external' | 'future_vod';
  thumbnailUrl?: string;
  duration?: string;
  speaker?: string;
  language?: 'sw' | 'en' | 'both';
  featured: boolean;
  status: PublishStatus;
  viewCount?: number;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSample?: boolean;
}

export interface ArticleItem {
  id: string;
  titleSw: string;
  titleEn: string;
  summarySw?: string;
  summaryEn?: string;
  contentSw: string;
  contentEn: string;
  category: string;
  coverImageUrl?: string;
  authorName: string;
  authorId: string;
  featured: boolean;
  status: PublishStatus;
  readTimeMinutes?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSample?: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  titleSw: string;
  titleEn: string;
  summarySw: string;
  summaryEn: string;
  detailsSw?: string;
  detailsEn?: string;
  deliverablesSw?: string[];
  deliverablesEn?: string[];
  benefitsSw?: string[];
  benefitsEn?: string[];
  imageUrl?: string;
  sortOrder?: number;
  published: boolean;
  bookingCategory?: BookingServiceCategory;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  titleSw: string;
  titleEn: string;
  descriptionSw?: string;
  descriptionEn?: string;
  category: string;
  coverImageUrl?: string;
  videoPreviewUrl?: string;
  projectDate?: string;
  featured: boolean;
  status: PublishStatus;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSample?: boolean;
}

export interface GalleryItem {
  id: string;
  titleSw: string;
  titleEn: string;
  descriptionSw?: string;
  descriptionEn?: string;
  category: string;
  imageUrl: string;
  eventDate?: string;
  published: boolean;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSample?: boolean;
}

export interface BookingRecord {
  id: string;
  referenceNumber: string;
  fullName: string;
  phone: string;
  email: string;
  requestedService: BookingServiceCategory;
  serviceLocation: string;
  preferredDate: string;
  additionalDetails?: string;
  status: BookingStatus;
  internalNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageRecord {
  id: string;
  fullName: string;
  phone?: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: unknown;
}

export interface BroadcastItem {
  id: string;
  titleSw: string;
  titleEn: string;
  descriptionSw?: string;
  descriptionEn?: string;
  provider: 'youtube' | 'external' | 'none';
  streamUrl?: string;
  status: 'live' | 'upcoming' | 'offline' | 'recorded';
  scheduledAt?: string;
  thumbnailUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnnouncementItem {
  id: string;
  titleSw: string;
  titleEn: string;
  bodySw?: string;
  bodyEn?: string;
  linkUrl?: string;
  eventDate?: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSample?: boolean;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  preferredLanguage: Language;
  status: 'active' | 'unsubscribed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  id: string;
  brandName: string;
  slogan: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  locationSw?: string;
  locationEn?: string;
  logoUrl?: string;
  youtubeUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  historySw?: string;
  historyEn?: string;
  updatedAt?: unknown;
}

export interface ActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}

export const VIDEO_CATEGORIES = [
  { id: 'Bible Teachings', sw: 'Mafundisho ya Biblia', en: 'Bible Teachings' },
  { id: 'Sermons', sw: 'Mahubiri', en: 'Sermons' },
  { id: 'Church Services', sw: 'Ibada za Kanisa', en: 'Church Services' },
  { id: 'Christian Programs', sw: 'Vipindi vya Kikristo', en: 'Christian Programs' },
  { id: 'Interviews', sw: 'Mahojiano', en: 'Interviews' },
  { id: 'Documentaries', sw: 'Makala Maalum', en: 'Documentaries' },
  { id: 'Youth Programs', sw: 'Vipindi vya Vijana', en: 'Youth Programs' },
  { id: 'Family and Community', sw: 'Familia na Jamii', en: 'Family & Community' },
  { id: 'Educational Content', sw: 'Elimu na Maarifa', en: 'Educational Content' },
  { id: 'Inspirational Messages', sw: 'Ujumbe wa Kutia Moyo', en: 'Inspirational Messages' },
] as const;

export const PORTFOLIO_CATEGORIES = [
  { id: 'Video Production', sw: 'Uzalishaji wa Video', en: 'Video Production' },
  { id: 'Photography', sw: 'Upigaji Picha', en: 'Photography' },
  { id: 'Live Streaming', sw: 'Matangazo ya Moja kwa Moja', en: 'Live Streaming' },
  { id: 'Graphic Design', sw: 'Ubunifu wa Picha', en: 'Graphic Design' },
  { id: 'Documentaries', sw: 'Makala Maalum', en: 'Documentaries' },
  { id: 'Church Events', sw: 'Matukio ya Kanisa', en: 'Church Events' },
  { id: 'Media Projects', sw: 'Miradi ya Habari', en: 'Media Projects' },
] as const;

export const GALLERY_CATEGORIES = [
  { id: 'Church Events', sw: 'Matukio ya Kanisa', en: 'Church Events' },
  { id: 'Conferences', sw: 'Mikutano na Semina', en: 'Conferences' },
  { id: 'Media Production', sw: 'Uzalishaji wa Habari', en: 'Media Production' },
  { id: 'Photography', sw: 'Upigaji Picha', en: 'Photography' },
  { id: 'Community Activities', sw: 'Shughuli za Jamii', en: 'Community Activities' },
  { id: 'Special Events', sw: 'Matukio Maalum', en: 'Special Events' },
] as const;

export const NEWS_CATEGORIES = [
  { id: 'Ministry Updates', sw: 'Taarifa za Huduma', en: 'Ministry Updates' },
  { id: 'Community Impact', sw: 'Athari kwa Jamii', en: 'Community Impact' },
  { id: 'Media & Broadcasting', sw: 'Habari na Utangazaji', en: 'Media & Broadcasting' },
  { id: 'Teachings & Faith', sw: 'Mafundisho na Imani', en: 'Teachings & Faith' },
  { id: 'Events & Conferences', sw: 'Matukio na Mikutano', en: 'Events & Conferences' },
] as const;

export const BOOKING_SERVICE_CATEGORIES: BookingServiceCategory[] = [
  'Video Production',
  'Photography',
  'Live Streaming',
  'Graphic Design',
  'Media Production',
  'Other',
];

export const BLUEPRINT_LIMITS = {
  fullNameMax: 120,
  phoneMax: 40,
  emailMax: 200,
  locationMax: 200,
  detailsMax: 2000,
  subjectMax: 200,
  messageMax: 3000,
  titleMax: 180,
  articleTitleMax: 200,
  summaryMax: 600,
  contentMax: 20000,
  urlMax: 500,
} as const;
