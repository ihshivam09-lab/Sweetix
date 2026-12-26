# SWEETIX — 45.5s SaaS Launch Video (User-Side Only)

Programmatic launch video for **SWEETIX** (`https://sweetix.vercel.app`), built with **Remotion**, **@remotion/captions**, **HyperFrames/HTML motion**, and **FFmpeg**.

> **Strict Rule:** 100% user-side only. Zero frames, mockups, URLs, or UI snippets from the admin panel.

## Timeline (1920×1080 • 30 fps • 1365 frames • 45.5s)

1. **00:00–00:07** — Hook / Kinetic Type: `Every craving deserves better.` / `Artisanal chocolate, reimagined.`
2. **00:07–00:14** — Brand Reveal + Badges: `SWEETIX` · `sweetix.vercel.app` · `Instant WhatsApp OTP` · `Curated Drops`
3. **00:14–00:25** — Desktop User Showcase: `Web Storefront` · `Browse. Pick. Done.` · `Live catalog` · `Transparent pricing` · `One-tap checkout`
4. **00:25–00:38** — Mobile User Walkthrough: `Mobile Experience` · `Built for thumb-speed.` · `OTP verified` · `Order confirmed` · `Trackable status`
5. **00:38–00:45.5** — Launch Outro: `SWEETIX` · **`Launch on 16 February 2027`** · `sweetix.vercel.app`

## Exact Render Commands

```bash
cd video
npm run typecheck
npm run still:all
npx remotion render src/index.ts SweetixLaunch out/sweetix-launch-1080p.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run export:gif
```

## HyperFrames / HTML Motion Preview

Open `video/hyperframes/sweetix-launch-motion.html` directly in any browser for the standalone HTML motion component using the exact same texts, palette, and scene timings.
