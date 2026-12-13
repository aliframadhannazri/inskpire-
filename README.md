# Inkspire

One project for everything Inkspire / SIRAT (PROVATS '26):

| Part | Folder | What it is |
| --- | --- | --- |
| **App** | repository root (`app/`, `lib/`, `components/`, `supabase/`) | Expo app for Android, iPhone and web, described below |
| **Website** | [`website/`](website/README.md) | Public one-page site: magazine, shop, podcast, submit, game, app |
| **Game** | [`game/`](game/README.md) | The SIRAT game (not started yet) |

All three share the same brand: colours and fonts in `constants/theme.ts`.

---

## The app

The companion app for the **Inkspire / SIRAT** magazine. The printed magazine stays the core product; the app adds:

1. **Shop**: SIRAT hardcopies and merchandise (pins, apparel, brand items) with cart, checkout, delivery or campus pickup, and order tracking.
2. **Read**: a paid online edition of each issue. Free preview pages; full issue unlocks after purchase and is read inside the app only (private storage, short-lived links, watermark).
3. **Submit**: readers share personal stories for the next issue, with consent, credit choice (name, pen name, anonymous), guidelines and an editorial review queue.
4. **Admin** (team only): products and stock, orders, magazine issues and pages, submission review and themes, store settings.

Built with **React Native + Expo** (Android, iPhone and web from one codebase), **Supabase** (accounts, database, file storage) and **ToyyibPay** (FPX and card payments).

---

## Setup, step by step

You need: a computer with [Node.js](https://nodejs.org) (LTS), a free [Supabase](https://supabase.com) account, and the **Expo Go** app on your phone.

### 1. Install

```bash
cd inkspire
npm install
```

### 2. Create the database

1. In Supabase, click **New project**. Pick a region close to Malaysia (Singapore).
2. Open **SQL Editor → New query**, paste everything from `supabase/migrations/0001_init.sql`, click **Run**.
3. New query again, paste `supabase/seed.sql`, **Run**. This adds sample products, Issue 1 and a story theme.

### 3. Connect the app

Already done: `lib/supabase.ts` points at the Inkspire project (`zefgxxiqpqemvzzqbjrf`) with its **publishable** key.
To use a different project, copy `.env.example` to `.env` and fill in that project's URL and publishable key.
Never put the **secret** key (`sb_secret_...`) in the app or the repo.

### 4. Run it

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Press `w` to open it in a browser.

### 5. Make yourself an admin

1. In the app, go to **Me → Sign in → Create account**.
   (To skip email confirmation while testing: Supabase → **Authentication → Sign In / Providers → Email** → turn off *Confirm email*.)
2. In Supabase **SQL Editor**, run (with your email):

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

3. Restart the app. **Me → Admin area** now appears.

### 6. Turn on payments (skipped in the draft)

> **Draft version:** payments are switched off in the app for now. The shop and magazine only show items, with no cart or checkout. The steps below are kept for later. The code removed for the draft can be brought back from git history.


Payments run in two small server functions in `supabase/functions/`. Install the Supabase CLI (`npm i -g supabase`), then:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-payment
supabase functions deploy toyyibpay-callback --no-verify-jwt
```

Then set secrets (Supabase → **Edge Functions → Secrets**, or `supabase secrets set NAME=value`):

| Secret | Demo (PROVATS'26) | Real payments |
| --- | --- | --- |
| `DEMO_PAYMENTS` | `true` – every payment succeeds instantly, no money moves | `false` |
| `TOYYIBPAY_BASE_URL` | – | `https://dev.toyyibpay.com` (sandbox) or `https://toyyibpay.com` (live) |
| `TOYYIBPAY_SECRET_KEY` | – | from your ToyyibPay account |
| `TOYYIBPAY_CATEGORY` | – | a category code you create in ToyyibPay |

Start with `DEMO_PAYMENTS=true`. When you want the real FPX screen, register at dev.toyyibpay.com (sandbox), fill in the three ToyyibPay secrets and set `DEMO_PAYMENTS=false`.

### 7. Add a real issue

Admin area → **Magazine issues** → open or add an issue → **Upload pages**. Export the magazine PDF as one JPG per page first, then pick all pages in order. Set the online release date 2–4 weeks after print launch to protect hardcopy sales.

---

## Placeholders to change

All of these are editable without touching code (Admin area or Supabase Table Editor):

| What | Placeholder now | Where to change |
| --- | --- | --- |
| Hardcopy price | RM15.00 | Admin → Products |
| Print + online bundle | RM19.00 | Admin → Products |
| Online issue price | RM9.00 | Admin → Magazine issues |
| Merch prices | Pin RM12, Tee RM35, Tote RM25 | Admin → Products |
| Delivery fee | RM8.00 | Admin → Store settings |
| Pickup location | "Inkspire booth, Faculty building" | Admin → Store settings |
| Delivery / pickup on or off | Both on | Admin → Store settings |
| Story length | 300–1,000 words | Admin → Store settings |
| Free preview pages | 3 | Admin → Magazine issues |
| Story theme | "A Turning Point" | Admin → Submissions → Set a new theme |
| Brand colours | Maroon / gold / paper | `constants/theme.ts` |
| Submission guidelines wording | Draft text | `app/guidelines.tsx` |

## How it's protected

- Prices and totals are calculated in the database (`place_order`), not trusted from the app.
- Only the payment server function can mark something as paid (`mark_paid`), after ToyyibPay's signed callback.
- Online issue pages sit in a private bucket; the database only signs links for preview pages or issues the reader has bought.
- Readers can't make themselves admins, change order status, see other people's data or read editor notes.

## Project layout

```
website/           public website (plain HTML)
game/              the SIRAT game
app/(tabs)/        Home, Shop, Read, Podcast, Submit, Me
app/product, cart, orders/     shop flow
app/issue, reader/             online edition
app/submissions, guidelines    reader stories
app/admin/                     team screens
lib/                           Supabase client, auth, cart, payments, uploads
supabase/migrations/           database tables, access rules, storage
supabase/functions/            payment server functions (ToyyibPay)
```
