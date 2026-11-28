# Security Specification — NEEMA LIGHT MEDIA Firestore Rules

## 1. Data Invariants
1. Public visitors can ONLY read `published` / `active` public content (`videos`, `articles`, `projects`, `gallery`, `services`, `announcements`, `broadcasts`, `settings`). Drafts and unpublished items are never publicly readable.
2. Private PII collections (`bookings`, `contactMessages`, `subscribers`, `administrators`, `activityLogs`) are NEVER publicly readable or listable by unauthenticated or non-staff users.
3. Public visitors can submit a new `Booking` (`status == 'new'`), a new `ContactMessage` (`status == 'unread'`), or subscribe to `subscribers` (`status == 'active'`) with strict key allowlists, size limits, and server `request.time` timestamps.
4. No user can self-assign administrator roles in `/administrators/{uid}`. Only the bootstrapped Super Admin (`munk.customersupport@gmail.com` with `email_verified == true`) or an existing active `super_admin` can create/update/delete administrator records.
5. Role boundaries:
   - `super_admin`: Full access including `/administrators`, `/settings`, `/activityLogs`.
   - `admin`: Manage content, bookings, contactMessages, broadcasts, announcements, subscribers, and settings.
   - `editor`: Manage `/articles` and `/announcements`.
   - `media_manager`: Manage `/videos`, `/projects`, `/gallery`, and `/broadcasts`.
6. All document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars) via `isValidId()`.
7. All writes enforce `createdAt == request.time` on create and `updatedAt == request.time` + immutable `createdAt` and `authorId` on update.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Privilege Escalation**: Anonymous or standard user creates `/administrators/{uid}` with `role: "super_admin"`.
2. **Unverified Email Spoofing**: Unverified token (`email_verified: false`) with email `munk.customersupport@gmail.com` tries to write `/settings/public`.
3. **Public PII Scraping (Bookings)**: Unauthenticated user calls `list` or `get` on `/bookings`.
4. **Public PII Scraping (Subscribers)**: Unauthenticated user calls `list` or `get` on `/subscribers`.
5. **Booking Status Tampering on Create**: Visitor creates a `/bookings/{id}` with `status: "confirmed"` instead of `"new"`.
6. **Shadow Field Injection**: Visitor creates a `/bookings/{id}` including an extra ghost field `isApproved: true` or `priorityOverride: 999`.
7. **ID Poisoning / Resource Exhaustion**: Attacker tries to create `/videos/<200-char-invalid-id>` or title exceeding maxLength.
8. **Draft Content Leak**: Unauthenticated user tries `get` or `list` on `/videos` where `status == 'draft'`.
9. **Role Boundary Violation (Editor -> Settings)**: An `editor` tries to update `/settings/public` or `/administrators/{id}`.
10. **Role Boundary Violation (Media Manager -> Bookings)**: A `media_manager` tries to read or update `/bookings/{id}`.
11. **Timestamp Forgery**: Authenticated admin tries to create an article with backdated `createdAt` != `request.time`.
12. **Immutable Author Tampering**: Authenticated editor tries to update `authorId` or `createdAt` on an existing `/articles/{id}`.
