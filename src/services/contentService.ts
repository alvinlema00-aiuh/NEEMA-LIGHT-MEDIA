import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  type ActivityLogRecord,
  type Administrator,
  type AnnouncementItem,
  type ArticleItem,
  type BookingRecord,
  type BookingServiceCategory,
  type BookingStatus,
  type BroadcastItem,
  type ContactMessageRecord,
  type GalleryItem,
  type Language,
  type ProjectItem,
  type ServiceItem,
  type SiteSettings,
  type SubscriberRecord,
  type VideoItem,
} from '../types/media';

// Curated local high-resolution assets generated for NEEMA LIGHT MEDIA
export const STUDIO_MEDIA_ASSETS = {
  heroStudio: '/src/assets/images/hero_broadcast_studio_1795867715509.jpg',
  videoProduction: '/src/assets/images/service_video_production_1795867715411.jpg',
  liveStreaming: '/src/assets/images/service_live_streaming_1795867716263.jpg',
  bibleTeaching: '/src/assets/images/editorial_bible_teaching_1795867717275.jpg',
  communityEvent: '/src/assets/images/portfolio_community_event_1795867717073.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'public',
  brandName: 'NEEMA LIGHT MEDIA',
  slogan: 'NURU KWA MATAIFA | LIGHT TO THE NATIONS',
  phone: '',
  whatsapp: '',
  email: '',
  locationSw: 'Eneo Rasmi Litawekwa (Kupitia Mipangilio ya Msimamizi)',
  locationEn: 'Official Location Pending (Editable in Admin Settings)',
  logoUrl: '',
  youtubeUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  historySw:
    'NEEMA LIGHT MEDIA ni jukwaa la Kikristo la habari za kidijitali lililojikita katika kueneza Neno la Mungu, kuelimisha jamii, na kuhamasisha mabadiliko chanya kupitia vyombo vya habari vya kisasa na teknolojia. Taarifa rasmi ya historia ya taasisi itaongezwa na wasimamizi mara itakapothibitishwa.',
  historyEn:
    'NEEMA LIGHT MEDIA is a Christian digital media platform dedicated to spreading the Word of God, educating communities, and inspiring positive transformation through modern media and technology. Verified institutional founding history will be published here by administrators.',
};

export const DEFAULT_SERVICES_CATALOG: ServiceItem[] = [
  {
    id: 'svc_video_production',
    slug: 'video-production',
    titleSw: 'Uzalishaji wa Video',
    titleEn: 'Video Production',
    summarySw:
      'Kurekodi ibada za kanisa, mahubiri, mafundisho ya Biblia, makala maalum, mahojiano na video za matangazo ya kihuduma.',
    summaryEn:
      'Recording church services, sermons, Bible teaching series, documentaries, interviews, and institutional promotional films.',
    detailsSw:
      'Timu yetu ya uzalishaji wa video inatumia kamera za sinema za kiwango cha kimataifa, mfumo safi wa sauti na uhariri wa kitaalamu kuhakikisha ujumbe wa Injili na shughuli za taasisi zinawasilishwa kwa ubora na heshima.',
    detailsEn:
      'Our video production team combines cinema-grade multi-camera capture, clean broadcast audio recording, and disciplined post-production to present Gospel teaching and institutional stories with clarity and excellence.',
    deliverablesSw: [
      'Kurekodi ibada za kanisa',
      'Kurekodi mahubiri',
      'Video za mafundisho ya Biblia',
      'Utengenezaji wa makala maalum (Documentaries)',
      'Mahojiano ya kitaalamu',
      'Video za matangazo ya kihuduma na kibiashara',
    ],
    deliverablesEn: [
      'Recording church services',
      'Recording sermons',
      'Bible teaching video series',
      'Documentary production',
      'Studio and field interviews',
      'Promotional video production',
    ],
    benefitsSw: [
      'Ubora wa picha za HD na 4K unaodumu kwa kumbukumbu za muda mrefu',
      'Sauti safi isiyo na kelele kwa mafundisho na kwaya',
      'Uhariri wa haraka tayari kwa YouTube, televisheni na mitandao ya kijamii',
    ],
    benefitsEn: [
      'Broadcast-ready HD and 4K visual fidelity built for archival longevity',
      'Clean speech and music audio capture tailored for teaching and worship',
      'Structured delivery formatted for YouTube, television, and mobile channels',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.videoProduction,
    sortOrder: 1,
    published: true,
    bookingCategory: 'Video Production',
  },
  {
    id: 'svc_photography',
    slug: 'photography',
    titleSw: 'Upigaji Picha wa Kitaalamu',
    titleEn: 'Photography',
    summarySw:
      'Upigaji picha wa matukio, ibada za kanisa, picha za watu binafsi (Portraits) na picha rasmi za taasisi.',
    summaryEn:
      'Event photography, church photography, portrait sessions, and professional institutional visual documentation.',
    detailsSw:
      'Tunahifadhi matukio muhimu ya kiroho na kijamii kupitia picha za kitaalamu zinazoeleza hadithi ya kweli kwa mwanga mzuri na mpangilio wa kihariri.',
    detailsEn:
      'We document sacred gatherings, conferences, and institutional milestones through composed editorial photography designed for print, press releases, and digital archives.',
    deliverablesSw: [
      'Upigaji picha wa matukio na mikutano',
      'Picha za ibada na sherehe za kanisa',
      'Picha za studio na watu binafsi (Portrait)',
      'Picha rasmi za taasisi na mashirika',
    ],
    deliverablesEn: [
      'Event and conference photography',
      'Church service and celebration coverage',
      'Portrait photography',
      'Professional institutional photography',
    ],
    benefitsSw: [
      'Mkusanyiko wa picha zilizohaririwa kwa rangi za asili na heshima',
      'Uwasilishaji wa haraka kwa matumizi ya habari na mitandao',
      'Hifadhi salama ya picha zenye ubora wa juu kwa uchapishaji',
    ],
    benefitsEn: [
      'Color-calibrated editorial curation preserving natural atmosphere',
      'Rapid digital turnaround for newsrooms and ministry communications',
      'High-resolution archival files ready for publications and large-format print',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.communityEvent,
    sortOrder: 2,
    published: true,
    bookingCategory: 'Photography',
  },
  {
    id: 'svc_live_streaming',
    slug: 'live-streaming',
    titleSw: 'Matangazo ya Moja kwa Moja',
    titleEn: 'Live Streaming',
    summarySw:
      'Kurusha mbashara ibada za kanisa, makongamano, semina, mikutano na matukio maalum kwa hadhira ya kimataifa.',
    summaryEn:
      'Multi-camera live broadcasting of church services, conferences, seminars, meetings, and special events to global audiences.',
    detailsSw:
      'Huduma yetu ya Live Streaming inaunganisha makanisa na taasisi na watazamaji duniani kote kwa kutumia kamera nyingi, michoro ya maandishi mbashara na ufuatiliaji wa mtandao wa kuaminika.',
    detailsEn:
      'Our live streaming unit connects ministries and organizations with audiences across nations using multi-camera switching, live lower-third graphics, and redundant stream encoding.',
    deliverablesSw: [
      'Utangazaji wa ibada za kanisa mbashara',
      'Makongamano na mikutano mikubwa',
      'Semina na mafundisho maalum',
      'Mikutano ya kitaasisi',
      'Matukio maalum ya jamii',
    ],
    deliverablesEn: [
      'Church service broadcasting',
      'Conferences and conventions',
      'Seminars and teaching intensives',
      'Institutional meetings and assemblies',
      'Special community events',
    ],
    benefitsSw: [
      'Mwonekano wa kamera nyingi unaoshirikisha watazamaji wa mbali',
      'Muunganisho wa moja kwa moja na YouTube Live na majukwaa mengine',
      'Nakala kamili ya video huhifadhiwa mara baada ya matangazo',
    ],
    benefitsEn: [
      'Multi-angle direction keeping remote congregations deeply engaged',
      'Seamless distribution to YouTube Live and dedicated broadcast portals',
      'Immediate VOD archive recorded alongside every live transmission',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.liveStreaming,
    sortOrder: 3,
    published: true,
    bookingCategory: 'Live Streaming',
  },
  {
    id: 'svc_graphic_design',
    slug: 'graphic-design',
    titleSw: 'Ubunifu wa Picha na Chapa',
    titleEn: 'Graphic Design',
    summarySw:
      'Ubunifu wa mabango, utambulisho wa chapa (Branding), michoro ya mitandao ya kijamii na miundo ya kanisa na huduma.',
    summaryEn:
      'Posters, institutional branding, promotional designs, social media graphics, and visual systems for churches and ministries.',
    detailsSw:
      'Tunabuni kazi za sanaa za kidijitali na uchapishaji zenye mpangilio safi, zinazozingatia uhalisia wa ujumbe wa Kikristo na viwango vya kisasa vya usanifu.',
    detailsEn:
      'We craft cohesive visual identities, print posters, sermon series graphics, and digital campaign templates built around clear typography and timeless visual restraint.',
    deliverablesSw: [
      'Mabango ya mikutano na matukio (Posters)',
      'Utambulisho wa chapa (Branding & Logos)',
      'Miundo ya matangazo ya huduma',
      'Michoro ya mitandao ya kijamii',
      'Kazi maalum za makanisa na huduma',
    ],
    deliverablesEn: [
      'Event and conference posters',
      'Institutional branding systems',
      'Promotional campaign designs',
      'Social media graphic kits',
      'Church and ministry visual designs',
    ],
    benefitsSw: [
      'Utambulisho thabiti unaojenga imani kwa hadhira',
      'Faili zilizo tayari kwa uchapishaji na mitandao yote',
      'Mawasiliano ya wazi yanayoeleweka kwa Kiswahili na Kiingereza',
    ],
    benefitsEn: [
      'Consistent visual identity that strengthens institutional trust',
      'Print-ready and digital-optimized deliverables included',
      'Bilingual Swahili and English layout precision',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.heroStudio,
    sortOrder: 4,
    published: true,
    bookingCategory: 'Graphic Design',
  },
  {
    id: 'svc_media_broadcasting',
    slug: 'media-production-broadcasting',
    titleSw: 'Uzalishaji wa Vipindi na Utangazaji',
    titleEn: 'Media Production & Broadcasting',
    summarySw:
      'Vipindi vya televisheni ya Kikristo, mafundisho ya Biblia, mahojiano, vipindi vya vijana, familia na elimu.',
    summaryEn:
      'Christian television programs, Bible teaching broadcasts, interviews, youth programs, family shows, and educational series.',
    detailsSw:
      'Tunaandaa vipindi vyenye mpangilio kuanzia utafiti wa mada, uandishi wa muswada, urekodi wa studio hadi usambazaji kwa vituo vya kidijitali na televisheni.',
    detailsEn:
      'From editorial concept and script structuring to studio filming and broadcast mastering, we produce enduring Christian television and digital series for diverse generations.',
    deliverablesSw: [
      'Vipindi vya televisheni ya Kikristo',
      'Vipindi vya mafundisho ya Biblia',
      'Mahojiano na mijadala ya kimaadili',
      'Vipindi vya vijana',
      'Vipindi vya familia na malezi',
      'Maudhui ya kielimu kwa jamii',
    ],
    deliverablesEn: [
      'Christian television programs',
      'Structured Bible teaching programs',
      'In-depth interviews and roundtables',
      'Youth programs',
      'Family programs',
      'Educational community content',
    ],
    benefitsSw: [
      'Mpangilio wa kipindi unaoshikilia umakini wa mtazamaji',
      'Maudhui yanayojenga maadili, elimu na imani',
      'Utayarishaji wa mfululizo wa vipindi (Seasons & Episodes)',
    ],
    benefitsEn: [
      'Editorial pacing engineered for sustained viewer engagement',
      'Content anchored in biblical integrity and community transformation',
      'Scalable episodic production architecture',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.bibleTeaching,
    sortOrder: 5,
    published: true,
    bookingCategory: 'Media Production',
  },
  {
    id: 'svc_digital_distribution',
    slug: 'digital-content-distribution',
    titleSw: 'Usambazaji wa Maudhui ya Kidijitali',
    titleEn: 'Digital Content Distribution',
    summarySw:
      'Usambazaji wa mafundisho ya Biblia, uchapishaji wa habari za Kikristo, usambazaji wa video, picha na usimamizi wa mitandao.',
    summaryEn:
      'Bible teaching distribution, Christian news publishing, video syndication, photography publishing, and social media management.',
    detailsSw:
      'Tunasaidia makanisa, wahubiri na taasisi kuhakikisha ujumbe wao hauishii ukumbini tu, bali unawafikia watu wengi zaidi mtandaoni kwa mpangilio bora.',
    detailsEn:
      'We help churches, ministries, and Christian institutions extend their reach beyond physical walls through structured multi-platform publishing, metadata optimization, and editorial distribution.',
    deliverablesSw: [
      'Usambazaji wa mafundisho ya Biblia mtandaoni',
      'Uchapishaji wa habari na makala za Kikristo',
      'Usambazaji wa video katika majukwaa mbalimbali',
      'Uchapishaji wa picha za matukio',
      'Usimamizi wa kurasa za mitandao ya kijamii',
    ],
    deliverablesEn: [
      'Bible teaching distribution',
      'Christian news publishing',
      'Multi-platform video distribution',
      'Photography publishing',
      'Social media channel management',
    ],
    benefitsSw: [
      'Kufikia hadhira ya kitaifa na kimataifa kwa mfumo mmoja',
      'Upangaji wa ratiba thabiti ya uchapishaji',
      'Uchambuzi wa ufikiaji ili kuboresha mawasiliano',
    ],
    benefitsEn: [
      'Consistent national and international audience reach from a central pipeline',
      'Disciplined editorial calendars across video, news, and photo',
      'Structured metadata and bilingual SEO discoverability',
    ],
    imageUrl: STUDIO_MEDIA_ASSETS.liveStreaming,
    sortOrder: 6,
    published: true,
    bookingCategory: 'Other',
  },
];

// Clearly marked demonstration previews shown ONLY when Firestore has 0 published records yet.
export const SAMPLE_VIDEOS: VideoItem[] = [
  {
    id: 'sample_vid_01',
    titleSw: 'Mfano: Msingi wa Neno Katika Kizazi cha Kidijitali',
    titleEn: 'Sample Preview: Anchoring Truth in a Digital Generation',
    descriptionSw:
      'Huu ni mfano wa maonyesho ya maktaba ya video. Wasimamizi wanaweza kuchapisha video halisi kupitia Dashibodi ya Msimamizi.',
    descriptionEn:
      'Demonstration preview entry illustrating the NEEMA LIGHT MEDIA video library layout. Administrators can publish official videos from the Admin Dashboard.',
    category: 'Bible Teachings',
    youtubeUrl: '',
    videoSourceType: 'future_vod',
    thumbnailUrl: STUDIO_MEDIA_ASSETS.bibleTeaching,
    duration: '34:15',
    speaker: 'NEEMA LIGHT MEDIA Archive (Sample)',
    language: 'both',
    featured: true,
    status: 'published',
    viewCount: 0,
    authorId: 'system',
    isSample: true,
  },
  {
    id: 'sample_vid_02',
    titleSw: 'Mfano: Uzalishaji wa Matangazo ya Ibada kwa Ubora',
    titleEn: 'Sample Preview: Multi-Camera Sanctuary Broadcast Standards',
    descriptionSw:
      'Mfano wa video ya kipindi cha ufundi na huduma ya matangazo ya Kikristo.',
    descriptionEn:
      'Sample showcase item demonstrating Christian broadcast program categorization and responsive player metadata.',
    category: 'Christian Programs',
    youtubeUrl: '',
    videoSourceType: 'future_vod',
    thumbnailUrl: STUDIO_MEDIA_ASSETS.heroStudio,
    duration: '22:40',
    speaker: 'Production Studio (Sample)',
    language: 'both',
    featured: true,
    status: 'published',
    viewCount: 0,
    authorId: 'system',
    isSample: true,
  },
  {
    id: 'sample_vid_03',
    titleSw: 'Mfano: Kongamano la Uongozi na Jamii',
    titleEn: 'Sample Preview: Community Leadership & Faith Dialogue',
    descriptionSw:
      'Mfano wa mahojiano na vipindi vya jamii katika maktaba ya NEEMA LIGHT MEDIA.',
    descriptionEn:
      'Sample preview entry for interviews, documentaries, and community transformation programming.',
    category: 'Interviews',
    youtubeUrl: '',
    videoSourceType: 'future_vod',
    thumbnailUrl: STUDIO_MEDIA_ASSETS.communityEvent,
    duration: '41:10',
    speaker: 'Editorial Desk (Sample)',
    language: 'both',
    featured: false,
    status: 'published',
    viewCount: 0,
    authorId: 'system',
    isSample: true,
  },
];

export const SAMPLE_ARTICLES: ArticleItem[] = [
  {
    id: 'sample_art_01',
    titleSw: 'Mfano: Jukumu la Habari za Kikristo Katika Kujenga Jamii Yenye Maadili',
    titleEn: 'Sample Editorial: The Role of Christian Digital Media in Community Transformation',
    summarySw:
      'Makala ya mfano inayoonesha muundo wa habari wa lugha mbili (Kiswahili na Kiingereza) tayari kwa wahariri kuchapisha taarifa rasmi.',
    summaryEn:
      'Sample editorial piece demonstrating bilingual Swahili and English publishing ready for verified institutional news updates.',
    contentSw:
      'Vyombo vya habari vya kisasa vina nafasi ya kipekee katika kuifikia jamii kwa ujumbe wa matumaini, ukweli na elimu sahihi. Kupitia jukwaa hili la NEEMA LIGHT MEDIA, wahariri walioteuliwa wataweza kuchapisha taarifa rasmi za matukio ya makanisa, mafundisho ya kiroho na habari za maendeleo ya jamii kwa Kiswahili na Kiingereza.\n\nKila taarifa inahifadhiwa katika kanzidata kuu moja ili ipatikane papo hapo kwenye tovuti hii pamoja na programu ya simu ya mkononi itakayofuata.',
    contentEn:
      'Modern digital communication carries an extraordinary responsibility to illuminate communities with truth, biblical wisdom, and constructive education. Through NEEMA LIGHT MEDIA, authorized editors can publish verified ministry updates, conference coverage, and Christian editorial articles simultaneously in Kiswahili and English.\n\nEvery published article is stored once in our centralized database so both this web platform and our upcoming mobile application stay synchronized in real time.',
    category: 'Media & Broadcasting',
    coverImageUrl: STUDIO_MEDIA_ASSETS.bibleTeaching,
    authorName: 'Editorial Desk (Sample)',
    authorId: 'system',
    featured: true,
    status: 'published',
    readTimeMinutes: 3,
    isSample: true,
  },
  {
    id: 'sample_art_02',
    titleSw: 'Mfano: Maandalizi ya Mfumo Mkuu wa Utangazaji wa Kidijitali',
    titleEn: 'Sample Update: Preparing a Unified Digital Broadcasting Ecosystem',
    summarySw:
      'Muhtasari wa awamu za ujenzi wa kituo cha matangazo ya video, habari na huduma za uzalishaji.',
    summaryEn:
      'Overview of our phased digital broadcasting architecture connecting live streaming, video on demand, and community updates.',
    contentSw:
      'Mfumo wa NEEMA LIGHT MEDIA umejengwa kwa awamu tatu za kitaalamu: jukwaa la umma la habari na video, mfumo salama wa usimamizi kwa watumishi wa habari, na upanuzi wa programu za simu na matangazo ya kimataifa.',
    contentEn:
      'The NEEMA LIGHT MEDIA architecture follows three disciplined phases: a polished public platform for media discovery, a role-protected administrative suite, and an expandable broadcasting and mobile ecosystem.',
    category: 'Ministry Updates',
    coverImageUrl: STUDIO_MEDIA_ASSETS.liveStreaming,
    authorName: 'Platform Architecture (Sample)',
    authorId: 'system',
    featured: false,
    status: 'published',
    readTimeMinutes: 2,
    isSample: true,
  },
];

export const SAMPLE_PROJECTS: ProjectItem[] = [
  {
    id: 'sample_proj_01',
    titleSw: 'Mfano: Uzalishaji wa Matangazo ya Kongamano la Kikanda',
    titleEn: 'Sample Case Study: Multi-Camera Regional Conference Production',
    descriptionSw:
      'Mradi wa mfano unaoonesha uwezo wa kamera nyingi, sauti ya studio na urushaji mbashara.',
    descriptionEn:
      'Sample portfolio entry showcasing multi-camera sanctuary capture, live broadcast switching, and archival mastering.',
    category: 'Live Streaming',
    coverImageUrl: STUDIO_MEDIA_ASSETS.liveStreaming,
    projectDate: '2026',
    featured: true,
    status: 'published',
    authorId: 'system',
    isSample: true,
  },
  {
    id: 'sample_proj_02',
    titleSw: 'Mfano: Mfululizo wa Video za Mafundisho ya Biblia',
    titleEn: 'Sample Case Study: Studio Bible Teaching Documentary Series',
    descriptionSw:
      'Mfano wa mradi wa urekodi wa mafundisho ya Biblia kwa ubora wa sinema na mwanga wa studio.',
    descriptionEn:
      'Sample production project highlighting cinema-grade lighting, acoustic clarity, and bilingual post-production.',
    category: 'Video Production',
    coverImageUrl: STUDIO_MEDIA_ASSETS.videoProduction,
    projectDate: '2026',
    featured: true,
    status: 'published',
    authorId: 'system',
    isSample: true,
  },
];

export const SAMPLE_GALLERY: GalleryItem[] = [
  {
    id: 'sample_gal_01',
    titleSw: 'Mfano: Studio Kuu ya Utangazaji',
    titleEn: 'Sample Frame: Broadcast Sanctuary Setup',
    descriptionSw: 'Picha ya mfano ya maandalizi ya kamera na mwanga studio.',
    descriptionEn: 'Sample editorial frame demonstrating gallery presentation and lightbox viewing.',
    category: 'Media Production',
    imageUrl: STUDIO_MEDIA_ASSETS.heroStudio,
    eventDate: '2026',
    published: true,
    authorId: 'system',
    isSample: true,
  },
  {
    id: 'sample_gal_02',
    titleSw: 'Mfano: Kongamano la Jamii na Uongozi',
    titleEn: 'Sample Frame: Community Leadership Gathering',
    descriptionSw: 'Picha ya mfano ya mkutano wa jamii na huduma.',
    descriptionEn: 'Sample documentary photograph from conference and community coverage.',
    category: 'Conferences',
    imageUrl: STUDIO_MEDIA_ASSETS.communityEvent,
    eventDate: '2026',
    published: true,
    authorId: 'system',
    isSample: true,
  },
  {
    id: 'sample_gal_03',
    titleSw: 'Mfano: Dawati la Udhibiti wa Matangazo',
    titleEn: 'Sample Frame: Live Broadcast Control Desk',
    descriptionSw: 'Picha ya mfano ya timu ya sauti na picha mbashara.',
    descriptionEn: 'Sample production frame from live audio and multi-view switching operations.',
    category: 'Media Production',
    imageUrl: STUDIO_MEDIA_ASSETS.liveStreaming,
    eventDate: '2026',
    published: true,
    authorId: 'system',
    isSample: true,
  },
];

export const SAMPLE_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'sample_ann_01',
    titleSw: 'Mfano: Jukwaa Rasmi la NEEMA LIGHT MEDIA Limezinduliwa Katika Awamu ya Kwanza',
    titleEn: 'Sample Notice: NEEMA LIGHT MEDIA Phase One Digital Platform Live',
    bodySw:
      'Wasimamizi wanaweza kuhariri matangazo ya matukio, taarifa za ibada na ratiba za matangazo mbashara kupitia Dashibodi ya Msimamizi.',
    bodyEn:
      'Administrators can publish official event notices, ministry announcements, and live broadcast schedules directly from the Admin Dashboard.',
    linkUrl: '/services',
    eventDate: '2026',
    active: true,
    isSample: true,
  },
];

// ---------------------------------------------------------
// URL & Helper Utilities
// ---------------------------------------------------------
export function extractYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        return trimmed;
      }
      if (parsed.pathname.startsWith('/live/')) {
        const id = parsed.pathname.split('/')[2];
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
      }
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${encodeURIComponent(v)}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function generateDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  const timePart = Date.now().toString(36);
  return `${prefix}_${timePart}_${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `NLM-${year}-${code}`;
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// ---------------------------------------------------------
// Centralized Real-Time Public Subscriptions
// ---------------------------------------------------------
export function subscribePublishedVideos(
  onData: (items: VideoItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'videos';
  const q = query(collection(db, path), where('status', '==', 'published'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as VideoItem);
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublishedArticles(
  onData: (items: ArticleItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'articles';
  const q = query(collection(db, path), where('status', '==', 'published'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as ArticleItem));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublishedServices(
  onData: (items: ServiceItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'services';
  const q = query(collection(db, path), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as ServiceItem);
      list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublishedProjects(
  onData: (items: ProjectItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'projects';
  const q = query(collection(db, path), where('status', '==', 'published'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as ProjectItem));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublishedGallery(
  onData: (items: GalleryItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'gallery';
  const q = query(collection(db, path), where('published', '==', true), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as GalleryItem));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeBroadcasts(
  onData: (items: BroadcastItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'broadcasts';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as BroadcastItem));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeActiveAnnouncements(
  onData: (items: AnnouncementItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'announcements';
  const q = query(collection(db, path), where('active', '==', true), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as AnnouncementItem));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublicSettings(
  onData: (settings: SiteSettings) => void
): Unsubscribe {
  const docRef = doc(db, 'settings', 'public');
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        onData({ ...DEFAULT_SITE_SETTINGS, ...(snap.data() as SiteSettings) });
      } else {
        onData(DEFAULT_SITE_SETTINGS);
      }
    },
    () => {
      onData(DEFAULT_SITE_SETTINGS);
    }
  );
}

// ---------------------------------------------------------
// Public Submissions (Bookings, Contact Messages, Subscribers)
// ---------------------------------------------------------
export async function submitBookingRequest(input: {
  fullName: string;
  phone: string;
  email: string;
  requestedService: BookingServiceCategory;
  serviceLocation: string;
  preferredDate: string;
  additionalDetails?: string;
}): Promise<{ id: string; referenceNumber: string }> {
  const id = generateDocId('bk');
  const referenceNumber = generateBookingReference();
  const path = `bookings/${id}`;
  try {
    await setDoc(doc(db, 'bookings', id), {
      id,
      referenceNumber,
      fullName: clampStr(input.fullName, BLUEPRINT_LIMITS.fullNameMax),
      phone: clampStr(input.phone, BLUEPRINT_LIMITS.phoneMax),
      email: clampStr(input.email, BLUEPRINT_LIMITS.emailMax).toLowerCase(),
      requestedService: input.requestedService,
      serviceLocation: clampStr(input.serviceLocation, BLUEPRINT_LIMITS.locationMax),
      preferredDate: clampStr(input.preferredDate, 40),
      additionalDetails: clampStr(input.additionalDetails, BLUEPRINT_LIMITS.detailsMax),
      status: 'new',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, referenceNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(input: {
  fullName: string;
  phone?: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: string }> {
  const id = generateDocId('msg');
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      id,
      fullName: clampStr(input.fullName, BLUEPRINT_LIMITS.fullNameMax),
      phone: clampStr(input.phone, BLUEPRINT_LIMITS.phoneMax),
      email: clampStr(input.email, BLUEPRINT_LIMITS.emailMax).toLowerCase(),
      subject: clampStr(input.subject, BLUEPRINT_LIMITS.subjectMax),
      message: clampStr(input.message, BLUEPRINT_LIMITS.messageMax),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
    return { id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(
  email: string,
  preferredLanguage: Language
): Promise<{ id: string }> {
  const id = generateDocId('sub');
  const path = `subscribers/${id}`;
  try {
    await setDoc(doc(db, 'subscribers', id), {
      id,
      email: clampStr(email, BLUEPRINT_LIMITS.emailMax).toLowerCase(),
      preferredLanguage,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------------------------------------------------------
// Admin Operations (Phase Two — Role-Protected in Firestore Rules)
// ---------------------------------------------------------
export async function logAdminActivity(entry: {
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  summary: string;
}): Promise<void> {
  const id = generateDocId('log');
  try {
    await setDoc(doc(db, 'activityLogs', id), {
      id,
      actorUid: entry.actorUid,
      actorEmail: entry.actorEmail,
      action: clampStr(entry.action, 80),
      targetCollection: clampStr(entry.targetCollection, 80),
      targetId: clampStr(entry.targetId, 128),
      summary: clampStr(entry.summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log skipped:', err);
  }
}

export async function fetchAllForAdmin<T>(collectionName: string): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function fetchAllWithoutOrder<T>(collectionName: string): Promise<T[]> {
  try {
    const snap = await getDocs(collection(db, collectionName));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function saveVideoAdmin(
  payload: Omit<VideoItem, 'createdAt' | 'updatedAt' | 'isSample'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `videos/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'videos', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 3000),
        descriptionEn: clampStr(payload.descriptionEn, 3000),
        category: clampStr(payload.category, 80),
        youtubeUrl: clampStr(payload.youtubeUrl, BLUEPRINT_LIMITS.urlMax),
        videoSourceType: payload.videoSourceType,
        thumbnailUrl: clampStr(payload.thumbnailUrl, BLUEPRINT_LIMITS.urlMax),
        duration: clampStr(payload.duration, 30),
        speaker: clampStr(payload.speaker, 120),
        language: payload.language ?? 'both',
        featured: Boolean(payload.featured),
        status: payload.status,
        viewCount: payload.viewCount ?? 0,
        authorId: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'videos', payload.id), {
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 3000),
        descriptionEn: clampStr(payload.descriptionEn, 3000),
        category: clampStr(payload.category, 80),
        youtubeUrl: clampStr(payload.youtubeUrl, BLUEPRINT_LIMITS.urlMax),
        videoSourceType: payload.videoSourceType,
        thumbnailUrl: clampStr(payload.thumbnailUrl, BLUEPRINT_LIMITS.urlMax),
        duration: clampStr(payload.duration, 30),
        speaker: clampStr(payload.speaker, 120),
        language: payload.language ?? 'both',
        featured: Boolean(payload.featured),
        status: payload.status,
        viewCount: payload.viewCount ?? 0,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_VIDEO' : 'UPDATE_VIDEO',
      targetCollection: 'videos',
      targetId: payload.id,
      summary: `${isNew ? 'Published/created' : 'Updated'} video: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteEntityAdmin(
  collectionName: string,
  id: string,
  label: string,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE',
      targetCollection: collectionName,
      targetId: id,
      summary: `Deleted ${collectionName} record: ${label}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveArticleAdmin(
  payload: Omit<ArticleItem, 'createdAt' | 'updatedAt' | 'isSample'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `articles/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'articles', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.articleTitleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.articleTitleMax),
        summarySw: clampStr(payload.summarySw, BLUEPRINT_LIMITS.summaryMax),
        summaryEn: clampStr(payload.summaryEn, BLUEPRINT_LIMITS.summaryMax),
        contentSw: clampStr(payload.contentSw, BLUEPRINT_LIMITS.contentMax),
        contentEn: clampStr(payload.contentEn, BLUEPRINT_LIMITS.contentMax),
        category: clampStr(payload.category, 80),
        coverImageUrl: clampStr(payload.coverImageUrl, BLUEPRINT_LIMITS.urlMax),
        authorName: clampStr(payload.authorName, 120),
        authorId: actor.uid,
        featured: Boolean(payload.featured),
        status: payload.status,
        readTimeMinutes: payload.readTimeMinutes ?? 3,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'articles', payload.id), {
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.articleTitleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.articleTitleMax),
        summarySw: clampStr(payload.summarySw, BLUEPRINT_LIMITS.summaryMax),
        summaryEn: clampStr(payload.summaryEn, BLUEPRINT_LIMITS.summaryMax),
        contentSw: clampStr(payload.contentSw, BLUEPRINT_LIMITS.contentMax),
        contentEn: clampStr(payload.contentEn, BLUEPRINT_LIMITS.contentMax),
        category: clampStr(payload.category, 80),
        coverImageUrl: clampStr(payload.coverImageUrl, BLUEPRINT_LIMITS.urlMax),
        authorName: clampStr(payload.authorName, 120),
        featured: Boolean(payload.featured),
        status: payload.status,
        readTimeMinutes: payload.readTimeMinutes ?? 3,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_ARTICLE' : 'UPDATE_ARTICLE',
      targetCollection: 'articles',
      targetId: payload.id,
      summary: `${isNew ? 'Created' : 'Updated'} article: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveProjectAdmin(
  payload: Omit<ProjectItem, 'createdAt' | 'updatedAt' | 'isSample'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `projects/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'projects', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 3000),
        descriptionEn: clampStr(payload.descriptionEn, 3000),
        category: clampStr(payload.category, 80),
        coverImageUrl: clampStr(payload.coverImageUrl, BLUEPRINT_LIMITS.urlMax),
        videoPreviewUrl: clampStr(payload.videoPreviewUrl, BLUEPRINT_LIMITS.urlMax),
        projectDate: clampStr(payload.projectDate, 40),
        featured: Boolean(payload.featured),
        status: payload.status,
        authorId: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'projects', payload.id), {
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 3000),
        descriptionEn: clampStr(payload.descriptionEn, 3000),
        category: clampStr(payload.category, 80),
        coverImageUrl: clampStr(payload.coverImageUrl, BLUEPRINT_LIMITS.urlMax),
        videoPreviewUrl: clampStr(payload.videoPreviewUrl, BLUEPRINT_LIMITS.urlMax),
        projectDate: clampStr(payload.projectDate, 40),
        featured: Boolean(payload.featured),
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_PROJECT' : 'UPDATE_PROJECT',
      targetCollection: 'projects',
      targetId: payload.id,
      summary: `${isNew ? 'Created' : 'Updated'} project: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveGalleryItemAdmin(
  payload: Omit<GalleryItem, 'createdAt' | 'updatedAt' | 'isSample'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `gallery/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'gallery', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, 150),
        titleEn: clampStr(payload.titleEn, 150),
        descriptionSw: clampStr(payload.descriptionSw, 600),
        descriptionEn: clampStr(payload.descriptionEn, 600),
        category: clampStr(payload.category, 80),
        imageUrl: clampStr(payload.imageUrl, BLUEPRINT_LIMITS.urlMax),
        eventDate: clampStr(payload.eventDate, 40),
        published: Boolean(payload.published),
        authorId: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'gallery', payload.id), {
        titleSw: clampStr(payload.titleSw, 150),
        titleEn: clampStr(payload.titleEn, 150),
        descriptionSw: clampStr(payload.descriptionSw, 600),
        descriptionEn: clampStr(payload.descriptionEn, 600),
        category: clampStr(payload.category, 80),
        imageUrl: clampStr(payload.imageUrl, BLUEPRINT_LIMITS.urlMax),
        eventDate: clampStr(payload.eventDate, 40),
        published: Boolean(payload.published),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_GALLERY' : 'UPDATE_GALLERY',
      targetCollection: 'gallery',
      targetId: payload.id,
      summary: `${isNew ? 'Added' : 'Updated'} gallery photo: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveBroadcastAdmin(
  payload: Omit<BroadcastItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `broadcasts/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'broadcasts', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 2000),
        descriptionEn: clampStr(payload.descriptionEn, 2000),
        provider: payload.provider,
        streamUrl: clampStr(payload.streamUrl, BLUEPRINT_LIMITS.urlMax),
        status: payload.status,
        scheduledAt: clampStr(payload.scheduledAt, 60),
        thumbnailUrl: clampStr(payload.thumbnailUrl, BLUEPRINT_LIMITS.urlMax),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'broadcasts', payload.id), {
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        descriptionSw: clampStr(payload.descriptionSw, 2000),
        descriptionEn: clampStr(payload.descriptionEn, 2000),
        provider: payload.provider,
        streamUrl: clampStr(payload.streamUrl, BLUEPRINT_LIMITS.urlMax),
        status: payload.status,
        scheduledAt: clampStr(payload.scheduledAt, 60),
        thumbnailUrl: clampStr(payload.thumbnailUrl, BLUEPRINT_LIMITS.urlMax),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_BROADCAST' : 'UPDATE_BROADCAST',
      targetCollection: 'broadcasts',
      targetId: payload.id,
      summary: `${isNew ? 'Scheduled' : 'Updated'} broadcast (${payload.status}): ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveAnnouncementAdmin(
  payload: Omit<AnnouncementItem, 'createdAt' | 'updatedAt' | 'isSample'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `announcements/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'announcements', payload.id), {
        id: payload.id,
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        bodySw: clampStr(payload.bodySw, 1000),
        bodyEn: clampStr(payload.bodyEn, 1000),
        linkUrl: clampStr(payload.linkUrl, BLUEPRINT_LIMITS.urlMax),
        eventDate: clampStr(payload.eventDate, 40),
        active: Boolean(payload.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'announcements', payload.id), {
        titleSw: clampStr(payload.titleSw, BLUEPRINT_LIMITS.titleMax),
        titleEn: clampStr(payload.titleEn, BLUEPRINT_LIMITS.titleMax),
        bodySw: clampStr(payload.bodySw, 1000),
        bodyEn: clampStr(payload.bodyEn, 1000),
        linkUrl: clampStr(payload.linkUrl, BLUEPRINT_LIMITS.urlMax),
        eventDate: clampStr(payload.eventDate, 40),
        active: Boolean(payload.active),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_ANNOUNCEMENT' : 'UPDATE_ANNOUNCEMENT',
      targetCollection: 'announcements',
      targetId: payload.id,
      summary: `${isNew ? 'Published' : 'Updated'} announcement: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function updateBookingStatusAdmin(
  id: string,
  status: BookingStatus,
  internalNotes: string,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await updateDoc(doc(db, 'bookings', id), {
      status,
      internalNotes: clampStr(internalNotes, 2000),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_BOOKING',
      targetCollection: 'bookings',
      targetId: id,
      summary: `Updated booking ${id} status to ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateContactMessageStatusAdmin(
  id: string,
  status: 'unread' | 'read' | 'replied',
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_MESSAGE',
      targetCollection: 'contactMessages',
      targetId: id,
      summary: `Marked contact message ${id} as ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateSiteSettingsAdmin(
  settings: SiteSettings,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = 'settings/public';
  try {
    const existing = await getDoc(doc(db, 'settings', 'public'));
    const data = {
      id: 'public',
      brandName: clampStr(settings.brandName || 'NEEMA LIGHT MEDIA', 120),
      slogan: clampStr(settings.slogan || 'NURU KWA MATAIFA | LIGHT TO THE NATIONS', 160),
      phone: clampStr(settings.phone, 60),
      whatsapp: clampStr(settings.whatsapp, 60),
      email: clampStr(settings.email, 200),
      locationSw: clampStr(settings.locationSw, 200),
      locationEn: clampStr(settings.locationEn, 200),
      logoUrl: clampStr(settings.logoUrl, BLUEPRINT_LIMITS.urlMax),
      youtubeUrl: clampStr(settings.youtubeUrl, 300),
      facebookUrl: clampStr(settings.facebookUrl, 300),
      instagramUrl: clampStr(settings.instagramUrl, 300),
      tiktokUrl: clampStr(settings.tiktokUrl, 300),
      historySw: clampStr(settings.historySw, 3000),
      historyEn: clampStr(settings.historyEn, 3000),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(doc(db, 'settings', 'public'), data);
    } else {
      await setDoc(doc(db, 'settings', 'public'), data);
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_SETTINGS',
      targetCollection: 'settings',
      targetId: 'public',
      summary: 'Updated institutional website settings',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdministratorAdmin(
  admin: Omit<Administrator, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `administrators/${admin.uid}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'administrators', admin.uid), {
        uid: admin.uid,
        email: clampStr(admin.email, 200).toLowerCase(),
        displayName: clampStr(admin.displayName, 120),
        role: admin.role,
        active: Boolean(admin.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'administrators', admin.uid), {
        displayName: clampStr(admin.displayName, 120),
        role: admin.role,
        active: Boolean(admin.active),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_ADMIN' : 'UPDATE_ADMIN',
      targetCollection: 'administrators',
      targetId: admin.uid,
      summary: `${isNew ? 'Added' : 'Updated'} administrator ${admin.email} (${admin.role})`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function seedDefaultServicesAdmin(actor: { uid: string; email: string }): Promise<void> {
  for (const svc of DEFAULT_SERVICES_CATALOG) {
    const path = `services/${svc.id}`;
    try {
      const refDoc = doc(db, 'services', svc.id);
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {
          id: svc.id,
          slug: svc.slug,
          titleSw: svc.titleSw,
          titleEn: svc.titleEn,
          summarySw: svc.summarySw,
          summaryEn: svc.summaryEn,
          detailsSw: svc.detailsSw ?? '',
          detailsEn: svc.detailsEn ?? '',
          imageUrl: svc.imageUrl ?? '',
          sortOrder: svc.sortOrder ?? 1,
          published: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  await logAdminActivity({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'SEED_SERVICES',
    targetCollection: 'services',
    summary: 'Initialized default 6 media service categories in Firestore',
  });
}

export async function uploadMediaAsset(file: File, folder: 'thumbnails' | 'gallery' | 'articles' | 'projects' | 'logo'): Promise<string> {
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `neema-light-media/${folder}/${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function saveServiceAdmin(
  payload: Omit<ServiceItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
): Promise<void> {
  const path = `services/${payload.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'services', payload.id), {
        id: payload.id,
        slug: clampStr(payload.slug, 80),
        titleSw: clampStr(payload.titleSw, 150),
        titleEn: clampStr(payload.titleEn, 150),
        summarySw: clampStr(payload.summarySw, 500),
        summaryEn: clampStr(payload.summaryEn, 500),
        detailsSw: clampStr(payload.detailsSw, 3000),
        detailsEn: clampStr(payload.detailsEn, 3000),
        imageUrl: clampStr(payload.imageUrl, BLUEPRINT_LIMITS.urlMax),
        sortOrder: payload.sortOrder ?? 1,
        published: Boolean(payload.published),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'services', payload.id), {
        slug: clampStr(payload.slug, 80),
        titleSw: clampStr(payload.titleSw, 150),
        titleEn: clampStr(payload.titleEn, 150),
        summarySw: clampStr(payload.summarySw, 500),
        summaryEn: clampStr(payload.summaryEn, 500),
        detailsSw: clampStr(payload.detailsSw, 3000),
        detailsEn: clampStr(payload.detailsEn, 3000),
        imageUrl: clampStr(payload.imageUrl, BLUEPRINT_LIMITS.urlMax),
        sortOrder: payload.sortOrder ?? 1,
        published: Boolean(payload.published),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_SERVICE' : 'UPDATE_SERVICE',
      targetCollection: 'services',
      targetId: payload.id,
      summary: `${isNew ? 'Added' : 'Updated'} service: ${payload.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export type AdminCollectionCounts = {
  videos: number;
  articles: number;
  projects: number;
  gallery: number;
  bookingsNew: number;
  bookingsTotal: number;
  subscribers: number;
};

export function formatFirestoreDate(ts: unknown, lang: Language): string {
  if (!ts) return '';
  try {
    let date: Date | null = null;
    if (typeof ts === 'string') {
      date = new Date(ts);
    } else if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
      date = (ts as { toDate: () => Date }).toDate();
    }
    if (!date || Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

// Re-export type helpers for cleaner imports
export type {
  ActivityLogRecord,
  Administrator,
  AnnouncementItem,
  ArticleItem,
  BookingRecord,
  BroadcastItem,
  ContactMessageRecord,
  GalleryItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SubscriberRecord,
  VideoItem,
};
