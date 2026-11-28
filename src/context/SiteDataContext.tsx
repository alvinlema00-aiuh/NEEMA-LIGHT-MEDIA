import React, { createContext, useContext, useEffect, useState } from 'react';
import { testConnection } from '../lib/firebase';
import {
  DEFAULT_SERVICES_CATALOG,
  DEFAULT_SITE_SETTINGS,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_ARTICLES,
  SAMPLE_GALLERY,
  SAMPLE_PROJECTS,
  SAMPLE_VIDEOS,
  subscribeActiveAnnouncements,
  subscribeBroadcasts,
  subscribePublicSettings,
  subscribePublishedArticles,
  subscribePublishedGallery,
  subscribePublishedProjects,
  subscribePublishedServices,
  subscribePublishedVideos,
} from '../services/contentService';
import type {
  AnnouncementItem,
  ArticleItem,
  BroadcastItem,
  GalleryItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  VideoItem,
} from '../types/media';

interface SiteDataContextValue {
  videos: VideoItem[];
  articles: ArticleItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  gallery: GalleryItem[];
  broadcasts: BroadcastItem[];
  announcements: AnnouncementItem[];
  settings: SiteSettings;
  usingSampleVideos: boolean;
  usingSampleArticles: boolean;
  usingSampleProjects: boolean;
  usingSampleGallery: boolean;
  usingSampleAnnouncements: boolean;
  isLoading: boolean;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [liveVideos, setLiveVideos] = useState<VideoItem[]>([]);
  const [liveArticles, setLiveArticles] = useState<ArticleItem[]>([]);
  const [liveServices, setLiveServices] = useState<ServiceItem[]>([]);
  const [liveProjects, setLiveProjects] = useState<ProjectItem[]>([]);
  const [liveGallery, setLiveGallery] = useState<GalleryItem[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [liveAnnouncements, setLiveAnnouncements] = useState<AnnouncementItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void testConnection();

    const unsubs = [
      subscribePublishedVideos(
        (items) => {
          setLiveVideos(items);
          setIsLoading(false);
        },
        () => setIsLoading(false)
      ),
      subscribePublishedArticles(
        (items) => setLiveArticles(items),
        () => {}
      ),
      subscribePublishedServices(
        (items) => setLiveServices(items),
        () => {}
      ),
      subscribePublishedProjects(
        (items) => setLiveProjects(items),
        () => {}
      ),
      subscribePublishedGallery(
        (items) => setLiveGallery(items),
        () => {}
      ),
      subscribeBroadcasts(
        (items) => setBroadcasts(items),
        () => {}
      ),
      subscribeActiveAnnouncements(
        (items) => setLiveAnnouncements(items),
        () => {}
      ),
      subscribePublicSettings((s) => setSettings(s)),
    ];

    const fallbackTimer = setTimeout(() => setIsLoading(false), 1800);

    return () => {
      clearTimeout(fallbackTimer);
      unsubs.forEach((u) => u());
    };
  }, []);

  const usingSampleVideos = liveVideos.length === 0;
  const usingSampleArticles = liveArticles.length === 0;
  const usingSampleProjects = liveProjects.length === 0;
  const usingSampleGallery = liveGallery.length === 0;
  const usingSampleAnnouncements = liveAnnouncements.length === 0;

  return (
    <SiteDataContext.Provider
      value={{
        videos: usingSampleVideos ? SAMPLE_VIDEOS : liveVideos,
        articles: usingSampleArticles ? SAMPLE_ARTICLES : liveArticles,
        services: liveServices.length > 0 ? liveServices : DEFAULT_SERVICES_CATALOG,
        projects: usingSampleProjects ? SAMPLE_PROJECTS : liveProjects,
        gallery: usingSampleGallery ? SAMPLE_GALLERY : liveGallery,
        broadcasts,
        announcements: usingSampleAnnouncements ? SAMPLE_ANNOUNCEMENTS : liveAnnouncements,
        settings,
        usingSampleVideos,
        usingSampleArticles,
        usingSampleProjects,
        usingSampleGallery,
        usingSampleAnnouncements,
        isLoading,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
