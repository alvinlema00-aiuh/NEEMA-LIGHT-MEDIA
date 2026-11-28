# NEEMA LIGHT MEDIA — Architecture, Deployment & Roadmap Documentation

**Official Brand:** NEEMA LIGHT MEDIA  
**Slogan:** NURU KWA MATAIFA | LIGHT TO THE NATIONS  
**Target Custom Domain:** `www.neemalightmedia.com`

---

## 1. Centralized Single-Backend Architecture (Web + Future Mobile Apps)

NEEMA LIGHT MEDIA operates on **one unified Firebase project** (`Cloud Firestore`, `Firebase Authentication`, and `Firebase Storage`) so that content published once in the Admin Dashboard immediately powers:
- This React + TypeScript web platform (`src/services/contentService.ts`).
- Future Android / iOS / Flutter / React Native mobile applications reading the exact same Firestore collections and schemas declared in `firebase-blueprint.json`.

### Shared Firestore Collections
- `/administrators/{uid}` — Role-based staff registry (`super_admin`, `admin`, `editor`, `media_manager`).
- `/videos/{videoId}` — Video library (YouTube, external links, and prepared `future_vod` fields).
- `/articles/{articleId}` — Bilingual Kiswahili + English news and editorial articles.
- `/services/{serviceId}` — Core media production service catalog.
- `/projects/{projectId}` — Production portfolio case studies.
- `/gallery/{itemId}` — Event and studio photography archive.
- `/bookings/{bookingId}` — Private customer service requests with unique `NLM-YYYY-XXXXXX` references.
- `/contactMessages/{messageId}` — Private visitor contact submissions.
- `/broadcasts/{broadcastId}` — Live, upcoming, offline, and recorded stream entries.
- `/announcements/{announcementId}` — Public institutional announcements and upcoming events.
- `/subscribers/{subscriberId}` — Newsletter subscribers (`preferredLanguage`, `status`).
- `/settings/public` — Editable logo URL, phone, WhatsApp, email, location, social links, and institutional history.
- `/activityLogs/{logId}` — Immutable administrative audit trail.

---

## 2. Phase Implementation Status

### Implemented Now (Phase One & Core Phase Two)
- **Phase One Public Platform**: Home (all 12 sections), About Us (8 sections), Our Services (6 disciplines), Videos & Media (10 categories, player modal, search, sharing), Portfolio (7 categories), Gallery (6 categories + lightbox), Live Broadcast Hub (honest offline/live handling), News & Updates (bilingual reader + Drop Cap formatting), Contact Us, Service Booking Form, and Global Search.
- **Bilingual System**: Kiswahili default (`sw`) and English (`en`) switcher in main navigation with zero-reload switching.
- **Phase Two Admin Dashboard (`/admin`)**: Google Sign-In + Firestore RBAC, Overview stats & activity logs, CRUD for Videos, Articles, Portfolio, Gallery, Services, Broadcasts, Announcements, Bookings status workflow, Contact Messages, Subscribers, Website Settings, and Super Admin RBAC management.

### Prepared for Future Expansion (Phase Three & Infrastructure)
1. **Firebase Storage Rules & Media Uploads**: Enable Firebase Storage in Firebase Console and apply Storage rules restricting uploads (`neema-light-media/**`) to verified staff (`administrators` role check) with file size/content-type limits.
2. **Firebase Cloud Messaging (FCM)**: Store device/web push tokens in `/subscribers/{id}` or `/users/{uid}/tokens` and send notifications via Cloud Functions when new videos, articles, or live broadcasts go live.
3. **Public User Accounts & Personalization**: Add `/users/{uid}` profiles for viewers to save favorite teachings, watch history, and notification preferences.
4. **Dedicated VOD & Live Streaming Infrastructure**: Connect Cloud Video Delivery / Mux / Cloudflare Stream or YouTube Live API via `videoSourceType: 'future_vod'` and `broadcasts.provider`.

---

## 3. Deployment, Domain & Backup Procedures

1. **Firebase Configuration**: Generated in `firebase-applet-config.json`. Never commit private service account JSONs or API secrets to client bundles.
2. **Security Rules Deployment**: Edit `firestore.rules`, validate with `npx eslint firestore.rules`, and deploy via Firebase CLI (`firebase deploy --only firestore:rules`) or AI Studio `DeployRules`.
3. **Initial Super Admin**: Sign in to `/admin` with `munk.customersupport@gmail.com` (verified Google account) and assign additional staff UIDs under **Administrators (RBAC)**.
4. **Custom Domain (`www.neemalightmedia.com`)**:
   - Verify domain ownership and availability.
   - Connect custom domain in Firebase Hosting / Cloud Run domain mapping and configure DNS `A` and `TXT` verification records.
5. **Backups & Recovery**: Schedule automated daily Cloud Firestore exports to a dedicated Google Cloud Storage bucket (`gcloud firestore export gs://<backup-bucket>`) with retention lifecycle rules.
