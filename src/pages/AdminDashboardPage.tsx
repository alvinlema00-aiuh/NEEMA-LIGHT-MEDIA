import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Radio,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  DEFAULT_SITE_SETTINGS,
  deleteEntityAdmin,
  fetchAllForAdmin,
  fetchAllWithoutOrder,
  formatFirestoreDate,
  generateDocId,
  saveAdministratorAdmin,
  saveAnnouncementAdmin,
  saveArticleAdmin,
  saveBroadcastAdmin,
  saveGalleryItemAdmin,
  saveProjectAdmin,
  saveServiceAdmin,
  saveVideoAdmin,
  seedDefaultServicesAdmin,
  updateBookingStatusAdmin,
  updateContactMessageStatusAdmin,
  updateSiteSettingsAdmin,
  uploadMediaAsset,
} from '../services/contentService';
import {
  GALLERY_CATEGORIES,
  NEWS_CATEGORIES,
  PORTFOLIO_CATEGORIES,
  VIDEO_CATEGORIES,
  type ActivityLogRecord,
  type Administrator,
  type AdminRole,
  type AnnouncementItem,
  type ArticleItem,
  type BookingRecord,
  type BookingStatus,
  type BroadcastItem,
  type ContactMessageRecord,
  type GalleryItem,
  type ProjectItem,
  type ServiceItem,
  type SiteSettings,
  type SubscriberRecord,
  type VideoItem,
} from '../types/media';

type AdminTab =
  | 'overview'
  | 'videos'
  | 'articles'
  | 'projects'
  | 'gallery'
  | 'services'
  | 'broadcasts'
  | 'announcements'
  | 'bookings'
  | 'messages'
  | 'subscribers'
  | 'settings'
  | 'staff';

export const AdminDashboardPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { user, role, isStaff, loading, authError, signInWithGoogle, logout } = useAuth();
  const { settings: livePublicSettings } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Admin datasets loaded from Firestore
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [staffList, setStaffList] = useState<Administrator[]>([]);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);

  // Form states
  const [videoForm, setVideoForm] = useState<Partial<VideoItem>>({
    titleSw: '',
    titleEn: '',
    descriptionSw: '',
    descriptionEn: '',
    category: 'Bible Teachings',
    youtubeUrl: '',
    videoSourceType: 'youtube',
    thumbnailUrl: '',
    duration: '',
    speaker: '',
    language: 'both',
    featured: false,
    status: 'published',
  });

  const [articleForm, setArticleForm] = useState<Partial<ArticleItem>>({
    titleSw: '',
    titleEn: '',
    summarySw: '',
    summaryEn: '',
    contentSw: '',
    contentEn: '',
    category: 'Ministry Updates',
    coverImageUrl: '',
    authorName: '',
    readTimeMinutes: 3,
    featured: false,
    status: 'published',
  });

  const [projectForm, setProjectForm] = useState<Partial<ProjectItem>>({
    titleSw: '',
    titleEn: '',
    descriptionSw: '',
    descriptionEn: '',
    category: 'Video Production',
    coverImageUrl: '',
    videoPreviewUrl: '',
    projectDate: '2026',
    featured: true,
    status: 'published',
  });

  const [galleryForm, setGalleryForm] = useState<Partial<GalleryItem>>({
    titleSw: '',
    titleEn: '',
    descriptionSw: '',
    descriptionEn: '',
    category: 'Church Events',
    imageUrl: '',
    eventDate: '2026',
    published: true,
  });

  const [broadcastForm, setBroadcastForm] = useState<Partial<BroadcastItem>>({
    titleSw: '',
    titleEn: '',
    descriptionSw: '',
    descriptionEn: '',
    provider: 'youtube',
    streamUrl: '',
    status: 'upcoming',
    scheduledAt: '',
    thumbnailUrl: '',
  });

  const [announcementForm, setAnnouncementForm] = useState<Partial<AnnouncementItem>>({
    titleSw: '',
    titleEn: '',
    bodySw: '',
    bodyEn: '',
    linkUrl: '',
    eventDate: '',
    active: true,
  });

  const [serviceForm, setServiceForm] = useState<Partial<ServiceItem>>({
    slug: '',
    titleSw: '',
    titleEn: '',
    summarySw: '',
    summaryEn: '',
    detailsSw: '',
    detailsEn: '',
    imageUrl: '',
    sortOrder: 1,
    published: true,
  });

  const [settingsForm, setSettingsForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [staffForm, setStaffForm] = useState<{
    uid: string;
    email: string;
    displayName: string;
    role: AdminRole;
    active: boolean;
  }>({
    uid: '',
    email: '',
    displayName: '',
    role: 'editor',
    active: true,
  });

  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingStatusDraft, setBookingStatusDraft] = useState<BookingStatus>('new');

  useEffect(() => {
    setSettingsForm(livePublicSettings);
  }, [livePublicSettings]);

  const canMedia = role === 'super_admin' || role === 'admin' || role === 'media_manager';
  const canEditor = role === 'super_admin' || role === 'admin' || role === 'editor';
  const canAdmin = role === 'super_admin' || role === 'admin';
  const isSuper = role === 'super_admin';

  const loadDashboardData = useCallback(async () => {
    if (!isStaff || !role) return;
    setBusy(true);
    try {
      const tasks: Promise<void>[] = [];
      if (canMedia) {
        tasks.push(
          fetchAllForAdmin<VideoItem>('videos').then(setVideos).catch(() => {}),
          fetchAllForAdmin<ProjectItem>('projects').then(setProjects).catch(() => {}),
          fetchAllForAdmin<GalleryItem>('gallery').then(setGallery).catch(() => {}),
          fetchAllForAdmin<BroadcastItem>('broadcasts').then(setBroadcasts).catch(() => {})
        );
      }
      if (canEditor) {
        tasks.push(
          fetchAllForAdmin<ArticleItem>('articles').then(setArticles).catch(() => {}),
          fetchAllForAdmin<AnnouncementItem>('announcements')
            .then(setAnnouncements)
            .catch(() => {})
        );
      }
      if (canAdmin) {
        tasks.push(
          fetchAllWithoutOrder<ServiceItem>('services').then(setServices).catch(() => {}),
          fetchAllForAdmin<BookingRecord>('bookings').then(setBookings).catch(() => {}),
          fetchAllForAdmin<ContactMessageRecord>('contactMessages')
            .then(setMessages)
            .catch(() => {}),
          fetchAllForAdmin<SubscriberRecord>('subscribers')
            .then(setSubscribers)
            .catch(() => {}),
          fetchAllForAdmin<ActivityLogRecord>('activityLogs').then(setLogs).catch(() => {})
        );
      }
      if (isSuper) {
        tasks.push(
          fetchAllWithoutOrder<Administrator>('administrators')
            .then(setStaffList)
            .catch(() => {})
        );
      }
      await Promise.all(tasks);
    } finally {
      setBusy(false);
    }
  }, [isStaff, role, canMedia, canEditor, canAdmin, isSuper]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const actor = user
    ? { uid: user.uid, email: user.email || 'admin@neemalightmedia.com' }
    : null;

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleUploadFile = async (
    file: File | undefined,
    folder: 'thumbnails' | 'gallery' | 'articles' | 'projects' | 'logo',
    onSuccessUrl: (url: string) => void
  ) => {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadMediaAsset(file, folder);
      onSuccessUrl(url);
      showNotice(
        'ok',
        lang === 'sw' ? 'Picha imepakiwa kikamilifu.' : 'Media asset uploaded.'
      );
    } catch (err) {
      showNotice(
        'err',
        err instanceof Error
          ? err.message
          : 'Upload requires Firebase Storage to be enabled on this project.'
      );
    } finally {
      setBusy(false);
    }
  };

  // Auth Loading / Sign-In / Unauthorized Screens
  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="text-sm text-[#475569]">
          {lang === 'sw' ? 'Inakagua ruhusa...' : 'Verifying administrator session...'}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-8 sm:p-10 text-center space-y-5">
          <Shield className="w-10 h-10 text-[#09182D] mx-auto" />
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
            {t.admin.signInTitle}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">{t.admin.signInDesc}</p>
          {authError && <p className="text-xs text-red-700">{authError}</p>}
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full px-5 py-3 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645] transition-colors"
          >
            {t.admin.signInBtn}
          </button>
        </div>
      </div>
    );
  }

  if (!isStaff || !actor) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-8 sm:p-10 text-center space-y-5">
          <Shield className="w-10 h-10 text-red-700 mx-auto" />
          <h1 className="font-serif text-2xl font-semibold text-[#09182D]">
            {t.admin.unauthorizedTitle}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            {t.admin.unauthorizedDesc}
          </p>
          <p className="text-xs font-mono text-[#475569] bg-[#ECEFF4] p-2.5 rounded">
            {user.email} · UID: {user.uid}
          </p>
          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 border border-[#D9DEE8] text-sm font-semibold rounded-md hover:bg-[#ECEFF4]"
          >
            {t.admin.signOutBtn}
          </button>
        </div>
      </div>
    );
  }

  const allNavItems: { id: AdminTab; label: string; icon: React.ReactNode; allowed: boolean }[] = [
    { id: 'overview', label: t.admin.overview, icon: <LayoutDashboard className="w-4 h-4" />, allowed: true },
    { id: 'videos', label: t.admin.videos, icon: <Video className="w-4 h-4" />, allowed: canMedia },
    { id: 'articles', label: t.admin.articles, icon: <FileText className="w-4 h-4" />, allowed: canEditor },
    { id: 'projects', label: t.admin.projects, icon: <FolderKanban className="w-4 h-4" />, allowed: canMedia },
    { id: 'gallery', label: t.admin.gallery, icon: <ImageIcon className="w-4 h-4" />, allowed: canMedia },
    { id: 'services', label: t.admin.services, icon: <Wrench className="w-4 h-4" />, allowed: canAdmin },
    { id: 'broadcasts', label: t.admin.broadcasts, icon: <Radio className="w-4 h-4" />, allowed: canMedia },
    { id: 'announcements', label: t.admin.announcements, icon: <Bell className="w-4 h-4" />, allowed: canEditor },
    { id: 'bookings', label: t.admin.bookings, icon: <CalendarCheck className="w-4 h-4" />, allowed: canAdmin },
    { id: 'messages', label: t.admin.messages, icon: <Mail className="w-4 h-4" />, allowed: canAdmin },
    { id: 'subscribers', label: t.admin.subscribers, icon: <Users className="w-4 h-4" />, allowed: canAdmin },
    { id: 'settings', label: t.admin.settings, icon: <Settings className="w-4 h-4" />, allowed: canAdmin },
    { id: 'staff', label: t.admin.staff, icon: <Shield className="w-4 h-4" />, allowed: isSuper },
  ];
  const navItems = allNavItems.filter((n) => n.allowed);

  const pendingBookingsCount = bookings.filter(
    (b) => b.status === 'new' || b.status === 'in_review'
  ).length;
  const newBookingsCount = bookings.filter((b) => b.status === 'new').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-[#D9DEE8] rounded-lg p-4 space-y-4">
          <div className="pb-3 border-b border-[#D9DEE8]">
            <p className="font-serif text-base font-bold text-[#09182D]">{t.admin.title}</p>
            <p className="text-xs text-[#475569] truncate mt-0.5">{user.email}</p>
            <p className="text-[11px] font-mono text-[#C47D00] uppercase mt-1">{role}</p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-[#09182D] text-white'
                    : 'text-[#475569] hover:bg-[#ECEFF4] hover:text-[#09182D]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-[#D9DEE8] rounded-md text-[#475569] hover:bg-[#ECEFF4] hover:text-[#09182D]"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.admin.signOutBtn}
          </button>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {notice && (
            <div
              className={`p-3.5 rounded-md text-xs font-medium border ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: t.admin.videos, val: videos.length },
                  {
                    label: t.admin.articles,
                    val: articles.filter((a) => a.status === 'published').length,
                  },
                  { label: t.admin.projects, val: projects.length },
                  { label: t.admin.gallery, val: gallery.length },
                  { label: lang === 'sw' ? 'Maombi Mapya' : 'New Requests', val: newBookingsCount },
                  {
                    label: lang === 'sw' ? 'Yanaendelea' : 'Pending Requests',
                    val: pendingBookingsCount,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-[#D9DEE8] rounded-lg p-4"
                  >
                    <p className="text-[11px] text-[#475569]">{stat.label}</p>
                    <p className="font-serif text-2xl font-bold text-[#09182D] tabular-nums mt-1">
                      {stat.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  {lang === 'sw' ? 'Shughuli za Hivi Karibuni' : 'Recent Administrative Activity'}
                </h2>
                {logs.length === 0 ? (
                  <p className="text-sm text-[#475569]">
                    {lang === 'sw'
                      ? 'Hakuna rekodi za shughuli bado.'
                      : 'No administrative activity logs recorded yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-[#D9DEE8]">
                    {logs.slice(0, 10).map((log) => (
                      <div
                        key={log.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#09182D]">{log.summary}</span>
                          <p className="text-[#475569] mt-0.5">
                            {log.actorEmail} · {log.action}
                          </p>
                        </div>
                        <span className="text-[#475569] shrink-0">
                          {formatFirestoreDate(log.createdAt, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. VIDEO MANAGEMENT */}
          {activeTab === 'videos' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !videoForm.id;
                    const id = videoForm.id || generateDocId('vid');
                    await saveVideoAdmin(
                      {
                        id,
                        titleSw: videoForm.titleSw || '',
                        titleEn: videoForm.titleEn || '',
                        descriptionSw: videoForm.descriptionSw || '',
                        descriptionEn: videoForm.descriptionEn || '',
                        category: videoForm.category || 'Bible Teachings',
                        youtubeUrl: videoForm.youtubeUrl || '',
                        videoSourceType: videoForm.videoSourceType || 'youtube',
                        thumbnailUrl: videoForm.thumbnailUrl || '',
                        duration: videoForm.duration || '',
                        speaker: videoForm.speaker || '',
                        language: videoForm.language || 'both',
                        featured: Boolean(videoForm.featured),
                        status: videoForm.status || 'published',
                        viewCount: videoForm.viewCount ?? 0,
                        authorId: videoForm.authorId || actor.uid,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Video saved to centralized database.');
                    setVideoForm({
                      titleSw: '',
                      titleEn: '',
                      descriptionSw: '',
                      descriptionEn: '',
                      category: 'Bible Teachings',
                      youtubeUrl: '',
                      videoSourceType: 'youtube',
                      thumbnailUrl: '',
                      duration: '',
                      speaker: '',
                      language: 'both',
                      featured: false,
                      status: 'published',
                    });
                    await loadDashboardData();
                  } catch (err) {
                    showNotice('err', err instanceof Error ? err.message : 'Error saving video');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                    {videoForm.id ? 'Edit Video' : 'Publish New Video'}
                  </h2>
                  {videoForm.id && (
                    <button
                      type="button"
                      onClick={() => setVideoForm({ category: 'Bible Teachings', videoSourceType: 'youtube', status: 'published', featured: false })}
                      className="text-xs text-[#C47D00] underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Title (Kiswahili) *"
                    value={videoForm.titleSw || ''}
                    onChange={(e) => setVideoForm({ ...videoForm, titleSw: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (English) *"
                    value={videoForm.titleEn || ''}
                    onChange={(e) => setVideoForm({ ...videoForm, titleEn: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={videoForm.category || 'Bible Teachings'}
                    onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    {VIDEO_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.en} / {c.sw}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="YouTube URL (https://youtube.com/watch?v=...)"
                    value={videoForm.youtubeUrl || ''}
                    onChange={(e) => setVideoForm({ ...videoForm, youtubeUrl: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <div className="flex gap-2">
                    <input
                      placeholder="Thumbnail URL"
                      value={videoForm.thumbnailUrl || ''}
                      onChange={(e) =>
                        setVideoForm({ ...videoForm, thumbnailUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D9DEE8] rounded-md cursor-pointer hover:bg-[#ECEFF4]">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadFile(e.target.files?.[0], 'thumbnails', (url) =>
                            setVideoForm((p) => ({ ...p, thumbnailUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Speaker"
                      value={videoForm.speaker || ''}
                      onChange={(e) => setVideoForm({ ...videoForm, speaker: e.target.value })}
                      className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <input
                      placeholder="Duration (e.g. 32:10)"
                      value={videoForm.duration || ''}
                      onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                      className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea
                    rows={2}
                    placeholder="Description (Kiswahili)"
                    value={videoForm.descriptionSw || ''}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, descriptionSw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description (English)"
                    value={videoForm.descriptionEn || ''}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, descriptionEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-xs">
                    <select
                      value={videoForm.status || 'published'}
                      onChange={(e) =>
                        setVideoForm({
                          ...videoForm,
                          status: e.target.value as 'published' | 'draft',
                        })
                      }
                      className="px-3 py-1.5 border border-[#D9DEE8] rounded-md bg-white"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(videoForm.featured)}
                        onChange={(e) =>
                          setVideoForm({ ...videoForm, featured: e.target.checked })
                        }
                      />
                      Featured
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Save Video
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {videos.map((v) => (
                  <div key={v.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09182D] truncate">
                        {v.titleEn} / {v.titleSw}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {v.category} · {v.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setVideoForm(v)}
                        className="px-3 py-1 text-xs border border-[#D9DEE8] rounded hover:bg-[#ECEFF4]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('videos', v.id, v.titleEn, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                        aria-label="Delete video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. NEWS & ARTICLES MANAGEMENT */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !articleForm.id;
                    const id = articleForm.id || generateDocId('art');
                    await saveArticleAdmin(
                      {
                        id,
                        titleSw: articleForm.titleSw || '',
                        titleEn: articleForm.titleEn || '',
                        summarySw: articleForm.summarySw || '',
                        summaryEn: articleForm.summaryEn || '',
                        contentSw: articleForm.contentSw || '',
                        contentEn: articleForm.contentEn || '',
                        category: articleForm.category || 'Ministry Updates',
                        coverImageUrl: articleForm.coverImageUrl || '',
                        authorName: articleForm.authorName || user.displayName || 'Editorial Desk',
                        authorId: articleForm.authorId || actor.uid,
                        featured: Boolean(articleForm.featured),
                        status: articleForm.status || 'published',
                        readTimeMinutes: Number(articleForm.readTimeMinutes) || 3,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Article saved.');
                    setArticleForm({
                      titleSw: '',
                      titleEn: '',
                      summarySw: '',
                      summaryEn: '',
                      contentSw: '',
                      contentEn: '',
                      category: 'Ministry Updates',
                      coverImageUrl: '',
                      authorName: '',
                      readTimeMinutes: 3,
                      featured: false,
                      status: 'published',
                    });
                    await loadDashboardData();
                  } catch (err) {
                    showNotice('err', err instanceof Error ? err.message : 'Error saving article');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  {articleForm.id ? 'Edit Article' : 'Create Bilingual Article'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Title (Kiswahili) *"
                    value={articleForm.titleSw || ''}
                    onChange={(e) => setArticleForm({ ...articleForm, titleSw: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (English) *"
                    value={articleForm.titleEn || ''}
                    onChange={(e) => setArticleForm({ ...articleForm, titleEn: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={articleForm.category || 'Ministry Updates'}
                    onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.en} / {c.sw}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Author Name *"
                    value={articleForm.authorName || ''}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, authorName: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <div className="flex gap-2 sm:col-span-2">
                    <input
                      placeholder="Cover Image URL"
                      value={articleForm.coverImageUrl || ''}
                      onChange={(e) =>
                        setArticleForm({ ...articleForm, coverImageUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D9DEE8] rounded-md cursor-pointer hover:bg-[#ECEFF4]">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadFile(e.target.files?.[0], 'articles', (url) =>
                            setArticleForm((p) => ({ ...p, coverImageUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea
                    rows={2}
                    placeholder="Summary (Kiswahili)"
                    value={articleForm.summarySw || ''}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, summarySw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={2}
                    placeholder="Summary (English)"
                    value={articleForm.summaryEn || ''}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, summaryEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    required
                    rows={5}
                    placeholder="Full Article Content (Kiswahili) *"
                    value={articleForm.contentSw || ''}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, contentSw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    required
                    rows={5}
                    placeholder="Full Article Content (English) *"
                    value={articleForm.contentEn || ''}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, contentEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs">
                    <select
                      value={articleForm.status || 'published'}
                      onChange={(e) =>
                        setArticleForm({
                          ...articleForm,
                          status: e.target.value as 'published' | 'draft',
                        })
                      }
                      className="px-3 py-1.5 border border-[#D9DEE8] rounded-md bg-white"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(articleForm.featured)}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, featured: e.target.checked })
                        }
                      />
                      Featured
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                  >
                    Save Article
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {articles.map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09182D] truncate">
                        {a.titleEn}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {a.category} · {a.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setArticleForm(a)}
                        className="px-3 py-1 text-xs border border-[#D9DEE8] rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('articles', a.id, a.titleEn, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. PORTFOLIO PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !projectForm.id;
                    const id = projectForm.id || generateDocId('proj');
                    await saveProjectAdmin(
                      {
                        id,
                        titleSw: projectForm.titleSw || '',
                        titleEn: projectForm.titleEn || '',
                        descriptionSw: projectForm.descriptionSw || '',
                        descriptionEn: projectForm.descriptionEn || '',
                        category: projectForm.category || 'Video Production',
                        coverImageUrl: projectForm.coverImageUrl || '',
                        videoPreviewUrl: projectForm.videoPreviewUrl || '',
                        projectDate: projectForm.projectDate || '2026',
                        featured: Boolean(projectForm.featured),
                        status: projectForm.status || 'published',
                        authorId: projectForm.authorId || actor.uid,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Project saved.');
                    setProjectForm({ category: 'Video Production', status: 'published', featured: true });
                    await loadDashboardData();
                  } catch (err) {
                    showNotice('err', err instanceof Error ? err.message : 'Error');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  {projectForm.id ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Project Title (SW) *"
                    value={projectForm.titleSw || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, titleSw: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Project Title (EN) *"
                    value={projectForm.titleEn || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, titleEn: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={projectForm.category || 'Video Production'}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    {PORTFOLIO_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.en}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Project Date (e.g. Nov 2026)"
                    value={projectForm.projectDate || ''}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, projectDate: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <div className="flex gap-2">
                    <input
                      placeholder="Cover Image URL"
                      value={projectForm.coverImageUrl || ''}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, coverImageUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <label className="inline-flex items-center px-3 py-2 text-xs border border-[#D9DEE8] rounded-md cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadFile(e.target.files?.[0], 'projects', (url) =>
                            setProjectForm((p) => ({ ...p, coverImageUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <input
                    placeholder="Optional Video Preview URL"
                    value={projectForm.videoPreviewUrl || ''}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, videoPreviewUrl: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={3}
                    placeholder="Description (SW)"
                    value={projectForm.descriptionSw || ''}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, descriptionSw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={3}
                    placeholder="Description (EN)"
                    value={projectForm.descriptionEn || ''}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, descriptionEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <select
                    value={projectForm.status || 'published'}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        status: e.target.value as 'published' | 'draft',
                      })
                    }
                    className="px-3 py-1.5 text-xs border border-[#D9DEE8] rounded-md bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                  >
                    Save Project
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {projects.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#09182D]">{p.titleEn}</p>
                      <p className="text-xs text-[#475569]">
                        {p.category} · {p.status}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setProjectForm(p)}
                        className="px-3 py-1 text-xs border border-[#D9DEE8] rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('projects', p.id, p.titleEn, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !galleryForm.id;
                    const id = galleryForm.id || generateDocId('gal');
                    await saveGalleryItemAdmin(
                      {
                        id,
                        titleSw: galleryForm.titleSw || '',
                        titleEn: galleryForm.titleEn || '',
                        descriptionSw: galleryForm.descriptionSw || '',
                        descriptionEn: galleryForm.descriptionEn || '',
                        category: galleryForm.category || 'Church Events',
                        imageUrl: galleryForm.imageUrl || '',
                        eventDate: galleryForm.eventDate || '2026',
                        published: galleryForm.published !== false,
                        authorId: galleryForm.authorId || actor.uid,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Gallery photo saved.');
                    setGalleryForm({ category: 'Church Events', published: true });
                    await loadDashboardData();
                  } catch (err) {
                    showNotice('err', err instanceof Error ? err.message : 'Error');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  Add / Edit Gallery Photo
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Title (SW) *"
                    value={galleryForm.titleSw || ''}
                    onChange={(e) => setGalleryForm({ ...galleryForm, titleSw: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (EN) *"
                    value={galleryForm.titleEn || ''}
                    onChange={(e) => setGalleryForm({ ...galleryForm, titleEn: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={galleryForm.category || 'Church Events'}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.en}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      required
                      placeholder="Image URL *"
                      value={galleryForm.imageUrl || ''}
                      onChange={(e) =>
                        setGalleryForm({ ...galleryForm, imageUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <label className="inline-flex items-center px-3 py-2 text-xs border border-[#D9DEE8] rounded-md cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadFile(e.target.files?.[0], 'gallery', (url) =>
                            setGalleryForm((p) => ({ ...p, imageUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                >
                  Save Photo
                </button>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {gallery.map((g) => (
                  <div key={g.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#09182D]">{g.titleEn}</p>
                      <p className="text-xs text-[#475569]">{g.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteEntityAdmin('gallery', g.id, g.titleEn, actor);
                        await loadDashboardData();
                      }}
                      className="p-1.5 text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. SERVICES MANAGEMENT */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#D9DEE8] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                    Media Production Services
                  </h2>
                  <p className="text-xs text-[#475569] mt-1">
                    Initialize or customize the 6 core service categories in Firestore.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await seedDefaultServicesAdmin(actor);
                      showNotice('ok', 'Default 6 services synced to Firestore.');
                      await loadDashboardData();
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="px-4 py-2 bg-[#C47D00] text-white text-xs font-semibold rounded-md whitespace-nowrap"
                >
                  Seed Default 6 Services
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !serviceForm.id;
                    const id = serviceForm.id || generateDocId('svc');
                    await saveServiceAdmin(
                      {
                        id,
                        slug: serviceForm.slug || id,
                        titleSw: serviceForm.titleSw || '',
                        titleEn: serviceForm.titleEn || '',
                        summarySw: serviceForm.summarySw || '',
                        summaryEn: serviceForm.summaryEn || '',
                        detailsSw: serviceForm.detailsSw || '',
                        detailsEn: serviceForm.detailsEn || '',
                        imageUrl: serviceForm.imageUrl || '',
                        sortOrder: Number(serviceForm.sortOrder) || 1,
                        published: serviceForm.published !== false,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Service saved.');
                    setServiceForm({ sortOrder: 1, published: true });
                    await loadDashboardData();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Slug (e.g. video-production)"
                    value={serviceForm.slug || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    type="number"
                    placeholder="Sort Order"
                    value={serviceForm.sortOrder ?? 1}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, sortOrder: Number(e.target.value) })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (SW)"
                    value={serviceForm.titleSw || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, titleSw: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (EN)"
                    value={serviceForm.titleEn || ''}
                    onChange={(e) => setServiceForm({ ...serviceForm, titleEn: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Summary (SW)"
                    value={serviceForm.summarySw || ''}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, summarySw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Summary (EN)"
                    value={serviceForm.summaryEn || ''}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, summaryEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                >
                  Save Service
                </button>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {services.map((s) => (
                  <div key={s.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#09182D]">{s.titleEn}</p>
                      <p className="text-xs text-[#475569]">{s.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setServiceForm(s)}
                        className="px-3 py-1 text-xs border border-[#D9DEE8] rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('services', s.id, s.titleEn, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. LIVE STREAMING */}
          {activeTab === 'broadcasts' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !broadcastForm.id;
                    const id = broadcastForm.id || generateDocId('brc');
                    await saveBroadcastAdmin(
                      {
                        id,
                        titleSw: broadcastForm.titleSw || '',
                        titleEn: broadcastForm.titleEn || '',
                        descriptionSw: broadcastForm.descriptionSw || '',
                        descriptionEn: broadcastForm.descriptionEn || '',
                        provider: broadcastForm.provider || 'youtube',
                        streamUrl: broadcastForm.streamUrl || '',
                        status: broadcastForm.status || 'upcoming',
                        scheduledAt: broadcastForm.scheduledAt || '',
                        thumbnailUrl: broadcastForm.thumbnailUrl || '',
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Broadcast configuration saved.');
                    setBroadcastForm({ provider: 'youtube', status: 'upcoming' });
                    await loadDashboardData();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  Configure Live or Upcoming Broadcast
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Title (SW) *"
                    value={broadcastForm.titleSw || ''}
                    onChange={(e) =>
                      setBroadcastForm({ ...broadcastForm, titleSw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (EN) *"
                    value={broadcastForm.titleEn || ''}
                    onChange={(e) =>
                      setBroadcastForm({ ...broadcastForm, titleEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={broadcastForm.status || 'upcoming'}
                    onChange={(e) =>
                      setBroadcastForm({
                        ...broadcastForm,
                        status: e.target.value as BroadcastItem['status'],
                      })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    <option value="live">Live Now (requires real stream URL)</option>
                    <option value="upcoming">Upcoming Broadcast</option>
                    <option value="recorded">Recorded / Previous</option>
                    <option value="offline">Offline</option>
                  </select>
                  <select
                    value={broadcastForm.provider || 'youtube'}
                    onChange={(e) =>
                      setBroadcastForm({
                        ...broadcastForm,
                        provider: e.target.value as BroadcastItem['provider'],
                      })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    <option value="youtube">YouTube Live</option>
                    <option value="external">External Provider</option>
                    <option value="none">None</option>
                  </select>
                  <input
                    placeholder="Stream URL (YouTube Live / Embed URL)"
                    value={broadcastForm.streamUrl || ''}
                    onChange={(e) =>
                      setBroadcastForm({ ...broadcastForm, streamUrl: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    placeholder="Scheduled Date & Time (e.g. Sun 10:00 EAT)"
                    value={broadcastForm.scheduledAt || ''}
                    onChange={(e) =>
                      setBroadcastForm({ ...broadcastForm, scheduledAt: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                >
                  Save Broadcast
                </button>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {broadcasts.map((b) => (
                  <div key={b.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#09182D]">{b.titleEn}</p>
                      <p className="text-xs text-[#475569]">
                        {b.status} · {b.provider} · {b.scheduledAt}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setBroadcastForm(b)}
                        className="px-3 py-1 text-xs border border-[#D9DEE8] rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('broadcasts', b.id, b.titleEn, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const isNew = !announcementForm.id;
                    const id = announcementForm.id || generateDocId('ann');
                    await saveAnnouncementAdmin(
                      {
                        id,
                        titleSw: announcementForm.titleSw || '',
                        titleEn: announcementForm.titleEn || '',
                        bodySw: announcementForm.bodySw || '',
                        bodyEn: announcementForm.bodyEn || '',
                        eventDate: announcementForm.eventDate || '',
                        linkUrl: announcementForm.linkUrl || '',
                        active: announcementForm.active !== false,
                      },
                      isNew,
                      actor
                    );
                    showNotice('ok', 'Announcement saved.');
                    setAnnouncementForm({ active: true });
                    await loadDashboardData();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  Publish Announcement / Upcoming Event
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Title (SW) *"
                    value={announcementForm.titleSw || ''}
                    onChange={(e) =>
                      setAnnouncementForm({ ...announcementForm, titleSw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Title (EN) *"
                    value={announcementForm.titleEn || ''}
                    onChange={(e) =>
                      setAnnouncementForm({ ...announcementForm, titleEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={2}
                    placeholder="Details (SW)"
                    value={announcementForm.bodySw || ''}
                    onChange={(e) =>
                      setAnnouncementForm({ ...announcementForm, bodySw: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <textarea
                    rows={2}
                    placeholder="Details (EN)"
                    value={announcementForm.bodyEn || ''}
                    onChange={(e) =>
                      setAnnouncementForm({ ...announcementForm, bodyEn: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                >
                  Save Announcement
                </button>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {announcements.map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#09182D]">{a.titleEn}</p>
                      <p className="text-xs text-[#475569]">
                        {a.active ? 'Active' : 'Hidden'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteEntityAdmin('announcements', a.id, a.titleEn, actor);
                        await loadDashboardData();
                      }}
                      className="p-1.5 text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. BOOKING MANAGEMENT */}
          {activeTab === 'bookings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                <div className="p-4 border-b border-[#D9DEE8]">
                  <h2 className="font-serif text-lg font-semibold text-[#09182D]">
                    Service Requests ({bookings.length})
                  </h2>
                </div>
                {bookings.length === 0 ? (
                  <p className="p-6 text-sm text-[#475569]">No booking requests yet.</p>
                ) : (
                  bookings.map((bk) => (
                    <button
                      key={bk.id}
                      type="button"
                      onClick={() => {
                        setSelectedBooking(bk);
                        setBookingStatusDraft(bk.status);
                        setBookingNotes(bk.internalNotes || '');
                      }}
                      className={`w-full text-left p-4 hover:bg-[#ECEFF4]/60 transition-colors flex items-center justify-between gap-4 ${
                        selectedBooking?.id === bk.id ? 'bg-[#ECEFF4]' : ''
                      }`}
                    >
                      <div>
                        <p className="text-xs font-mono text-[#C47D00] font-semibold">
                          {bk.referenceNumber}
                        </p>
                        <p className="text-sm font-semibold text-[#09182D]">{bk.fullName}</p>
                        <p className="text-xs text-[#475569]">
                          {bk.requestedService} · {bk.preferredDate}
                        </p>
                      </div>
                      <span className="text-xs font-semibold uppercase text-[#09182D]">
                        {bk.status}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="lg:col-span-5 bg-white border border-[#D9DEE8] rounded-lg p-6">
                {selectedBooking ? (
                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-xs font-mono text-[#C47D00]">
                        {selectedBooking.referenceNumber}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#09182D]">
                        {selectedBooking.fullName}
                      </h3>
                    </div>
                    <div className="space-y-1 text-xs text-[#475569]">
                      <p>Phone: {selectedBooking.phone}</p>
                      <p>Email: {selectedBooking.email}</p>
                      <p>Service: {selectedBooking.requestedService}</p>
                      <p>Location: {selectedBooking.serviceLocation}</p>
                      <p>Preferred Date: {selectedBooking.preferredDate}</p>
                    </div>
                    {selectedBooking.additionalDetails && (
                      <p className="text-xs bg-[#ECEFF4] p-3 rounded">
                        {selectedBooking.additionalDetails}
                      </p>
                    )}

                    <div className="space-y-2 pt-3 border-t border-[#D9DEE8]">
                      <label className="block text-xs font-semibold text-[#09182D]">
                        Status
                      </label>
                      <select
                        value={bookingStatusDraft}
                        onChange={(e) =>
                          setBookingStatusDraft(e.target.value as BookingStatus)
                        }
                        className="w-full px-3 py-2 text-xs border border-[#D9DEE8] rounded-md bg-white"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <label className="block text-xs font-semibold text-[#09182D]">
                        Internal Notes
                      </label>
                      <textarea
                        rows={3}
                        value={bookingNotes}
                        onChange={(e) => setBookingNotes(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#D9DEE8] rounded-md"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await updateBookingStatusAdmin(
                            selectedBooking.id,
                            bookingStatusDraft,
                            bookingNotes,
                            actor
                          );
                          showNotice('ok', 'Booking status updated.');
                          await loadDashboardData();
                        }}
                        className="w-full py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                      >
                        Update Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#475569]">
                    Select a service request to inspect customer details and update status.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 10. CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
              <div className="p-4 border-b border-[#D9DEE8]">
                <h2 className="font-serif text-lg font-semibold text-[#09182D]">
                  Contact Messages ({messages.length})
                </h2>
              </div>
              {messages.length === 0 ? (
                <p className="p-6 text-sm text-[#475569]">No messages received yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-sm text-[#09182D]">{m.subject}</p>
                      <select
                        value={m.status}
                        onChange={async (e) => {
                          await updateContactMessageStatusAdmin(
                            m.id,
                            e.target.value as 'unread' | 'read' | 'replied',
                            actor
                          );
                          await loadDashboardData();
                        }}
                        className="px-2.5 py-1 text-xs border border-[#D9DEE8] rounded bg-white"
                      >
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                        <option value="replied">Replied</option>
                      </select>
                    </div>
                    <p className="text-xs text-[#475569]">
                      {m.fullName} · {m.email} {m.phone ? `· ${m.phone}` : ''}
                    </p>
                    <p className="text-sm text-[#09182D]">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 11. SUBSCRIBERS */}
          {activeTab === 'subscribers' && (
            <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
              <div className="p-4 border-b border-[#D9DEE8]">
                <h2 className="font-serif text-lg font-semibold text-[#09182D]">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
              </div>
              {subscribers.length === 0 ? (
                <p className="p-6 text-sm text-[#475569]">No subscribers registered yet.</p>
              ) : (
                subscribers.map((sub) => (
                  <div key={sub.id} className="p-4 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#09182D]">{sub.email}</span>
                    <span className="text-xs text-[#475569]">
                      {sub.preferredLanguage.toUpperCase()} · {sub.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 12. WEBSITE SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await updateSiteSettingsAdmin(settingsForm, actor);
                  showNotice('ok', 'Website settings updated across platform.');
                } catch (err) {
                  showNotice('err', err instanceof Error ? err.message : 'Update failed');
                } finally {
                  setBusy(false);
                }
              }}
              className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-5"
            >
              <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                Official Website & Institutional Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">Official Logo URL</label>
                  <div className="flex gap-2">
                    <input
                      value={settingsForm.logoUrl || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, logoUrl: e.target.value })
                      }
                      placeholder="https://... or upload official logo"
                      className="flex-1 px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                    />
                    <label className="inline-flex items-center px-3 py-2 text-xs border border-[#D9DEE8] rounded-md cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleUploadFile(e.target.files?.[0], 'logo', (url) =>
                            setSettingsForm((p) => ({ ...p, logoUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">Phone Number</label>
                  <input
                    value={settingsForm.phone || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">WhatsApp Number</label>
                  <input
                    value={settingsForm.whatsapp || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">Official Email</label>
                  <input
                    value={settingsForm.email || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">Location (SW)</label>
                  <input
                    value={settingsForm.locationSw || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, locationSw: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#09182D]">Location (EN)</label>
                  <input
                    value={settingsForm.locationEn || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, locationEn: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                </div>
                <input
                  placeholder="YouTube URL"
                  value={settingsForm.youtubeUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
                <input
                  placeholder="Facebook URL"
                  value={settingsForm.facebookUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
                <input
                  placeholder="Instagram URL"
                  value={settingsForm.instagramUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
                <input
                  placeholder="TikTok URL"
                  value={settingsForm.tiktokUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tiktokUrl: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
                <textarea
                  rows={3}
                  placeholder="Institutional History (SW)"
                  value={settingsForm.historySw || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, historySw: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
                <textarea
                  rows={3}
                  placeholder="Institutional History (EN)"
                  value={settingsForm.historyEn || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, historyEn: e.target.value })
                  }
                  className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 bg-[#09182D] text-white text-xs font-semibold rounded-md"
              >
                Save Website Settings
              </button>
            </form>
          )}

          {/* 13. STAFF / RBAC (SUPER ADMIN ONLY) */}
          {activeTab === 'staff' && isSuper && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    const existing = staffList.some((s) => s.uid === staffForm.uid);
                    await saveAdministratorAdmin(staffForm, !existing, actor);
                    showNotice('ok', 'Administrator role saved.');
                    setStaffForm({
                      uid: '',
                      email: '',
                      displayName: '',
                      role: 'editor',
                      active: true,
                    });
                    await loadDashboardData();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-[#D9DEE8] rounded-lg p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#09182D]">
                  Role-Based Access Control (Super Admin Only)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Firebase User UID *"
                    value={staffForm.uid}
                    onChange={(e) => setStaffForm({ ...staffForm, uid: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Verified Google Email *"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <input
                    required
                    placeholder="Display Name *"
                    value={staffForm.displayName}
                    onChange={(e) =>
                      setStaffForm({ ...staffForm, displayName: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md"
                  />
                  <select
                    value={staffForm.role}
                    onChange={(e) =>
                      setStaffForm({ ...staffForm, role: e.target.value as AdminRole })
                    }
                    className="px-3 py-2 text-sm border border-[#D9DEE8] rounded-md bg-white"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">Administrator</option>
                    <option value="editor">Editor</option>
                    <option value="media_manager">Media Manager</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 bg-[#09182D] text-white text-xs font-semibold rounded-md"
                >
                  Assign Role
                </button>
              </form>

              <div className="bg-white border border-[#D9DEE8] rounded-lg divide-y divide-[#D9DEE8]">
                {staffList.map((st) => (
                  <div key={st.uid} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#09182D]">{st.displayName}</p>
                      <p className="text-xs text-[#475569]">
                        {st.email} · {st.role} · {st.active ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                    {st.uid !== user.uid && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEntityAdmin('administrators', st.uid, st.email, actor);
                          await loadDashboardData();
                        }}
                        className="p-1.5 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
