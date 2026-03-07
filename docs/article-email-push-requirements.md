# Article Email Push Requirements

Status: Deferred

Owner: Evan Payne

Last updated: 2026-03-07

## 1. Background

The blog now supports server-rendered post pages, RSS, sitemap, and robots. The next growth feature is optional email subscription so readers can receive notifications when new articles are published.

This document defines the first version of the email push feature, but implementation is intentionally deferred.

## 2. Goals

- Allow readers to subscribe to blog updates with their email address.
- Send a notification email when a new article is published.
- Keep the initial version simple, reliable, and low-maintenance.
- Ensure the feature can later expand to support language preference, topic preference, and digest emails.

## 3. Non-Goals

- No full newsletter editor in the first phase.
- No complex automation journeys in the first phase.
- No per-user recommendation system.
- No in-app notification center.
- No custom analytics dashboard beyond provider-side reporting.

## 4. Primary Use Cases

### Reader subscription

- A visitor enters their email on the blog page.
- The visitor confirms subscription through double opt-in email.
- The visitor receives future new-post notifications.

### New article publication

- A new post is created and published.
- The system determines whether subscribers should be notified.
- One email campaign is sent for that article.
- The same article must not trigger duplicate sends.

### Unsubscribe

- A subscriber clicks unsubscribe from any email.
- Future sends stop immediately.
- The subscriber record is retained with unsubscribed status.

## 5. Product Scope

### Phase 1: New post alerts only

- Single-purpose subscription form for blog updates.
- Double opt-in confirmation.
- One email per newly published article.
- Unsubscribe link in every email.
- Basic status tracking: pending, active, unsubscribed.

### Phase 2: Subscriber preferences

- Language preference: `zh`, `en`.
- Topic preference: `AI`, `engineering`, `notes`, `projects`, or similar.
- Optional send frequency: immediate vs weekly digest.

### Phase 3: Editorial controls

- Custom email subject override.
- Custom email excerpt override.
- Optional skip-send toggle for a specific post.
- Scheduled send time.

## 6. Current Content/Publishing Context

The site currently publishes content from markdown files under `content/blog/`.

Recommended future publication flags in frontmatter:

```yaml
published: true
notify_subscribers: true
language: zh
email_subject: ""
email_excerpt: ""
```

Notes:

- `published` controls whether the post is publicly visible.
- `notify_subscribers` allows skipping email for certain posts.
- `language` allows future list segmentation.
- `email_subject` and `email_excerpt` override defaults when present.

## 7. Functional Requirements

### 7.1 Subscription capture

- The blog page must expose an email subscription entry point.
- The form must validate email format before submission.
- The API must rate-limit repeated attempts.
- The API must include bot protection such as honeypot or Turnstile in production.
- The UI must clearly explain what the user is subscribing to.

### 7.2 Double opt-in

- New subscribers must enter `pending` state first.
- A confirmation email must be sent with a unique confirmation link.
- Clicking the link activates the subscription.
- Expired or invalid confirmation links must fail safely.

### 7.3 Publishing trigger

- Email send must happen only after the article is publicly available.
- Saving a draft must not trigger email.
- Editing an already-published article must not automatically resend email.
- The system must persist whether a post has already triggered a campaign.

### 7.4 Email content

- Default subject should use the article title.
- Default body should include:
  - article title
  - short excerpt
  - cover image if available
  - read-more link
  - unsubscribe link
- The email should render correctly on mobile.

### 7.5 Unsubscribe

- Every email must contain a one-click unsubscribe link.
- Unsubscribe must take effect immediately.
- Unsubscribed users must not be deleted from records by default.

## 8. Recommended Architecture

### Option A: Managed subscriber platform

Recommended first implementation.

Stack:

- Vercel app for UI and API entry points
- Third-party email/subscriber platform for list management and sending

Pros:

- Fastest to launch
- Handles double opt-in, unsubscribe, and deliverability basics
- Lower maintenance burden

Cons:

- Less control over subscriber data and workflow logic

### Option B: Self-managed subscriber system

Recommended only after Phase 1 proves demand.

Stack:

- Vercel app
- Postgres or similar database
- Email sending provider
- Background jobs or scheduled processing

Pros:

- Full control over data model and send logic
- Easier future segmentation and editorial workflows

Cons:

- More engineering and operational overhead

## 9. Proposed Data Model

If self-managed later, start with these tables.

### subscribers

- `id`
- `email`
- `status` (`pending`, `active`, `unsubscribed`, `bounced`, `complained`)
- `locale`
- `topics`
- `source`
- `confirmation_token`
- `unsubscribe_token`
- `confirmed_at`
- `unsubscribed_at`
- `created_at`
- `updated_at`

### campaigns

- `id`
- `post_slug`
- `post_title`
- `subject`
- `status` (`draft`, `scheduled`, `sending`, `sent`, `failed`)
- `scheduled_at`
- `sent_at`
- `provider_campaign_id`
- `created_at`
- `updated_at`

### deliveries

- `id`
- `campaign_id`
- `subscriber_id`
- `provider_message_id`
- `status`
- `sent_at`
- `bounced_at`
- `complained_at`
- `opened_at` (optional later)
- `clicked_at` (optional later)

## 10. Proposed API Surface

### Public

- `POST /api/subscribe`
  - create pending subscription
- `GET /api/subscribe/confirm?token=...`
  - confirm pending subscription
- `GET /api/unsubscribe?token=...`
  - unsubscribe active subscription

### Internal / admin

- `POST /api/internal/campaigns/create`
  - create campaign for a post
- `POST /api/internal/campaigns/send`
  - send campaign after publish checks

## 11. Publish Trigger Strategy

Recommended trigger order:

1. A new post is committed and deployed.
2. Production deployment succeeds.
3. The system checks frontmatter and campaign history.
4. If `published=true` and `notify_subscribers=true` and no prior campaign exists, create/send the campaign.

Guardrails:

- Never send on local save.
- Never send on draft.
- Never resend the same campaign automatically.
- Allow future manual resend, but only as an explicit editorial action.

## 12. UX Requirements

### Blog page form copy

Suggested positioning:

- “Subscribe for new posts”
- “Get an email when a new article goes live. No spam, unsubscribe anytime.”

### Success states

- Pending confirmation: “Check your inbox to confirm subscription.”
- Confirmed: “You’re subscribed.”
- Already subscribed: “This email is already active.”
- Unsubscribed: “You’ve been unsubscribed.”

## 13. Security and Compliance Requirements

- Must support double opt-in.
- Must include unsubscribe in every send.
- Must not expose subscriber emails in logs or frontend responses.
- Must apply rate limiting to subscription endpoints.
- Must support SPF, DKIM, and DMARC before production email launch.
- Must retain suppression state for unsubscribed/bounced/complained addresses.

## 14. Metrics

Minimum success metrics for Phase 1:

- confirmed subscriber count
- confirmation rate
- unsubscribe rate
- bounce rate
- open rate if provided by vendor
- click-through rate if provided by vendor

## 15. Open Questions

- Will subscriptions support both Chinese and English content at launch?
- Should every post notify subscribers, or only selected posts?
- Should project updates eventually share the same list?
- Is weekly digest needed before the list reaches meaningful size?

## 16. Recommended Next Step When Work Resumes

When implementation resumes, build in this order:

1. Choose provider strategy (managed vs self-managed).
2. Add a real blog subscription form.
3. Add `POST /api/subscribe`.
4. Add double opt-in confirmation flow.
5. Add article publish trigger with idempotency.
6. Add unsubscribe flow.
7. Add basic analytics/reporting.
