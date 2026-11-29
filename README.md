# Unfold - Skill Learning Platform

Unfold is a social learning app built around short, practical skill videos. It gives learners a place to discover ideas from other creators, share what they are practicing, and keep a visible record of their progress. Videos are organized with skill tags so people can explore topics, find relevant posts, and connect with creators learning or teaching similar skills.

## What you can do

- Browse a ranked video feed, filter it by skill, and open posts in a full-screen reel view.
- Search for creators, posts and skills, and browse all 70 skills in Discover.
- Upload a video from your photo library or Files, add a caption and up to three skill tags, and publish it with a generated thumbnail.
- Like, comment on (and delete your comments), save and share posts; follow creators and visit their profiles.
- Record practice sessions with a skill, minutes and notes; see your streak, weekly minutes, time per skill and journal history.
- Follow learning paths: short structured courses with lessons, practice tasks, a final quiz and a skill certificate.
- Get "learn this next" suggestions from the skill mentor, based on what you like, save, comment on and watch.
- See a creator dashboard (likes, comments, minutes watched) for your own posts.
- Try Unfold Plus (free trial; no payments yet), which unlocks every lesson in the premium paths.

## Local app setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Add your Supabase values to `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon or publishable key>
   ```
3. Start the app and open it in Expo Go (SDK 58)
   ```bash
   npx expo start
   ```

## Demo mode

The login screen always offers **Explore the demo**. Demo mode uses sample creators and posts, and keeps everything you do (likes, posts, journal, path progress) on the device. It is also the only mode when `.env` has no valid Supabase keys, so the app can be shown offline or while the Supabase project is paused.

## Supabase setup

Run every file in `supabase/migrations/` in order in the SQL editor (or `supabase db push`). Migration `202611290008_paths_views_profiles.sql` adds:

- automatic profile rows for new sign-ups
- `video_views` (watch time for ranking and creator stats)
- `path_progress` and `certificates` for learning paths
- `profiles.plus_until` for Unfold Plus
- `user_id` and `avatar_url` on `feed_view`

The app keeps working before 008 is applied: path progress falls back to the device and watch time is skipped.

## Architecture

- **Frontend:** Expo SDK 58, Expo Router, React Native 0.88, React Compiler
- **Backend:** Supabase Postgres with row-level security, Auth and Storage (bucket `videos`)
- `lib/api.ts` is the only module that talks to Supabase; every call also has a demo-mode branch.
- `lib/ranking.ts` holds feed ranking and the skill mentor; `lib/insights.ts` holds streak and chart maths (local calendar days, not UTC).
- `lib/paths.ts` holds the learning path catalog.
- Screens live in `app/`, shared UI in `components/`, and design tokens in `styles/theme.ts`.
- Import navigation hooks (`useFocusEffect`, `ThemeProvider`, …) from `expo-router`, not `@react-navigation/*`: Expo Router 58 bundles its own copy.
