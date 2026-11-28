import React, { useEffect } from 'react';
import { ExternalLink, Film, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { extractYouTubeEmbedUrl, formatFirestoreDate } from '../services/contentService';
import type { VideoItem } from '../types/media';
import { ResilientImage } from './ResilientImage';
import { ShareBar } from './ShareBar';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  relatedVideos: VideoItem[];
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  relatedVideos,
  onClose,
  onSelectVideo,
}) => {
  const { lang, t } = useLanguage();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (video) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const title = lang === 'sw' ? video.titleSw : video.titleEn;
  const description = lang === 'sw' ? video.descriptionSw : video.descriptionEn;
  const embedUrl = extractYouTubeEmbedUrl(video.youtubeUrl);
  const dateLabel = formatFirestoreDate(video.createdAt, lang);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#09182D]/85 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-5xl bg-[#F7F8FA] border border-[#D9DEE8] rounded-lg overflow-hidden my-6">
        {/* Top Modal Bar */}
        <div className="px-5 py-3.5 bg-white border-b border-[#D9DEE8] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#475569] min-w-0">
            <span className="font-semibold text-[#09182D] truncate">{video.category}</span>
            {dateLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateLabel}</span>
              </>
            )}
            {video.isSample && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C47D00] font-medium">{t.home.sampleLabel}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D9DEE8] bg-white text-[#09182D] hover:bg-[#ECEFF4] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
            {t.videos.closePlayer}
          </button>
        </div>

        {/* Responsive Video Player */}
        <div className="bg-[#09182D] aspect-video w-full">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : video.youtubeUrl ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white">
              <Film className="w-10 h-10 text-[#FFB800] mb-3" />
              <p className="text-sm text-white/80 mb-4 max-w-md">
                {lang === 'sw'
                  ? 'Video hii inapatikana kupitia kiungo cha nje kilichosajiliwa.'
                  : 'This video is hosted on an external provider link.'}
              </p>
              <a
                href={video.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5A600] text-[#09182D] text-sm font-semibold rounded-md hover:bg-[#FFB800] transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                {lang === 'sw' ? 'Fungua Video' : 'Open External Video'}
              </a>
            </div>
          ) : (
            <div className="relative w-full h-full">
              <ResilientImage
                src={video.thumbnailUrl}
                alt={title}
                aspectClass="h-full"
                fallbackTitle={title}
              />
              <div className="absolute inset-0 bg-[#09182D]/75 flex flex-col items-center justify-center p-6 text-center text-white">
                <Film className="w-10 h-10 text-[#FFB800] mb-3" />
                <p className="font-serif text-xl font-semibold mb-2">{title}</p>
                <p className="text-sm text-white/80 max-w-lg">
                  {video.isSample
                    ? lang === 'sw'
                      ? 'Hii ni kadi ya mfano ya maktaba. Msimamizi anaweza kuweka kiungo halisi cha YouTube kupitia Dashibodi.'
                      : 'This is a demonstration preview entry. An administrator can attach a real YouTube or media URL from the Admin Dashboard.'
                    : t.videos.futureVodNote}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Video Details + Related Videos */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#09182D]">
              {title}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569]">
              {video.speaker && <span>{video.speaker}</span>}
              {video.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{video.duration}</span>
                </>
              )}
              {typeof video.viewCount === 'number' && video.viewCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {video.viewCount} {t.videos.views}
                  </span>
                </>
              )}
            </div>
            {description && (
              <p className="text-sm sm:text-base text-[#09182D]/85 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            )}
            <div className="pt-4 border-t border-[#D9DEE8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#475569]">
                {t.videos.sourceNotice}:{' '}
                <span className="font-medium text-[#09182D]">
                  {video.videoSourceType === 'youtube'
                    ? t.videos.youtubeSource
                    : t.videos.futureVodNote}
                </span>
              </p>
              <ShareBar title={title} />
            </div>
          </div>

          <div className="border-t lg:border-t-0 lg:border-l border-[#D9DEE8] pt-6 lg:pt-0 lg:pl-6">
            <h3 className="font-serif text-base font-semibold text-[#09182D] mb-4">
              {t.videos.relatedVideos}
            </h3>
            <div className="space-y-3">
              {relatedVideos.slice(0, 4).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectVideo(rel)}
                  className="w-full text-left flex gap-3 p-2 rounded-md hover:bg-[#ECEFF4] transition-colors group"
                >
                  <div className="w-24 shrink-0 rounded overflow-hidden">
                    <ResilientImage
                      src={rel.thumbnailUrl}
                      alt={lang === 'sw' ? rel.titleSw : rel.titleEn}
                      aspectClass="aspect-video"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#09182D] group-hover:underline line-clamp-2">
                      {lang === 'sw' ? rel.titleSw : rel.titleEn}
                    </p>
                    <p className="text-[11px] text-[#475569] mt-1">{rel.category}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
