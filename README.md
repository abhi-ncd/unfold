# Unfold - Skill Learning Platform

Unfold is a short-form skill learning app (Instagram-style feed, skill tags, and learning insights).

## Local app setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Copy env template
   ```bash
   cp .env.example .env
   ```
3. Add your Supabase values in `.env`
4. Start app
   ```bash
   npx expo start
   ```

## Supabase setup

1. Create a Supabase project
2. Run SQL migration from:
   - `supabase/migrations/202604090001_init_unfold.sql`
3. Create a storage bucket named `videos`
4. Set storage policies:
   - public read for feed assets
   - authenticated users can upload to their own folder (`auth.uid()`)

## Current architecture

- **Frontend:** Expo Router + React Native
- **Backend:** Supabase Postgres + RLS
- **Auth:** Supabase Auth
- **Storage:** Supabase Storage (S3-compatible object storage model)
- **Analytics source:** `learning_sessions` table

## Notes

- If Supabase env vars are missing, feed and insights fall back to local seed data so the app still runs.
- Primary app screens are under `app/(tabs)`.
