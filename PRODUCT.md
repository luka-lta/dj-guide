# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Beginner DJs who recently bought a Pioneer DJ device (XDJ-RX3 or DDJ-FLX4) and are learning at home: figuring out what each control does, setting up rekordbox, and practicing mixing basics in front of their gear, with the phone next to the device.

## Product Purpose

DJ Guide is a pocket reference and learning companion for that first stretch of DJing. It explains the controls of the user's specific device, walks through rekordbox workflows, teaches mixing fundamentals (gain staging, volume, harmonic mixing, setup), and solves common problems. Success means a beginner finds the answer to "what does this knob do / why does this sound wrong" in seconds, without leaving their practice session for a video.

## Positioning

Device-specific and fast: controls are mapped exactly to the user's own device, content is bundled offline, bilingual (DE/EN), and searchable, instead of a 40-minute generic YouTube tutorial or a manufacturer manual.

## Operating Context

- Used at home while practicing, phone beside the controller or standalone unit; glance, read, return to the gear.
- Sections (tabs): Pult (device controls by zone), rekordbox (tutorial chapters), Grundlagen (DJ basics and theory), Troubleshoot (problem → cause → fix), Tools (Camelot matcher, BPM tapper, phrase trainer).
- Pro screen as modal (`app/pro.tsx`), reachable from header, bookmarks, teasers, expiry notices, and tools.

## Capabilities and Constraints

- Supported devices: XDJ-RX3 and DDJ-FLX4. Content is static TypeScript data in `src/data/`, all strings `LocalizedString { de, en }`; UI strings in `src/i18n/locales/`. German is default and fallback.
- Expo SDK 57 / React Native 0.86, expo-router. iOS portrait-only, no tablet. Dark UI only (`userInterfaceStyle: dark`).
- Monetization: banner ads, interstitials with cooldown, rewarded video granting 1 hour ad-free, and a one-time "DJ Guide Pro" purchase (no ads, bookmarks in all sections, phrase trainer and BPM tapper). UMP consent / privacy options must stay reachable.
- Firebase Analytics and Crashlytics are integrated.
- Live in App Store and Google Play (0.7.0).
- Open: whether more devices will be added; no decision recorded.

## Brand Commitments

- Store name: "DJ Guide". Bilingual voice: direct, informal ("du" in German), practical.
- App icons: `assets/DJ_GUIDE_DARK.png`, `assets/DJ_GUDE_WHITE.jpg`.

## Evidence on Hand

- App Store screenshots: `docs/app-store-screenshots/`.
- No testimonials, ratings, user counts, or press on hand; do not fabricate them.

## Product Principles

1. Answer in seconds: search and scanning beat long reading.
2. Exact to the user's device; never generic where specific is possible.
3. Works offline, in both languages, with equal quality.
4. Monetization never blocks learning: ads and Pro stay out of the way of the content a beginner came for.
