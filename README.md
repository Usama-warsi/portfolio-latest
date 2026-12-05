# Codrammer portfolio

Next.js (static export) served by Cloudflare Workers Static Assets.

```bash
npm install
npm run dev       # local dev at http://localhost:3000
npm run preview   # build + run on the local Workers runtime (http://localhost:8787)
npx wrangler login   # once
npm run deploy    # build + deploy to Cloudflare
```

## CDN (frames + project images)
Frames (`public/frames`) and project images (`public/projects`) are served from
`https://cdn1.cynnstudios.com/codrammer` — R2 bucket `portfolio`, folder `codrammer/`, in the **Cynn Studios** Cloudflare account
(CORS: GET from any origin). The URL is set in `.env.production` (`NEXT_PUBLIC_CDN_URL`);
`public/.assetsignore` keeps those folders out of the Worker deploy. `npm run dev` uses the local files.
After adding or changing a frame/image, upload it to the bucket too, e.g.:
```bash
CLOUDFLARE_ACCOUNT_ID=11c653110b48a3a5f023ed6ff3448bcb npx wrangler r2 object put portfolio/codrammer/projects/x.webp \
  --file public/projects/x.webp --remote --content-type image/webp --cache-control "public, max-age=31536000, immutable"
```
The site Worker itself is in the **Codrammer01** account (`CLOUDFLARE_ACCOUNT_ID=da789ab5e89827d39150a4b2fe2a1a2f npm run deploy`).

Loading: the loader waits only for the hero + first 2 sections' frames (`PRELOAD_SECTIONS` in
`lib/character.ts`); the rest download in the background.

## Hero character
- Frames: `public/frames/frame_0001.webp … frame_0480.webp`, extracted from `assets/uservideo.mp4` (24fps).
- Animation logic: `lib/character.ts` (frame ranges in `SEG` / `LOOK`, cues in `CUE`).
- Copy: `lib/content.ts` (set `cvUrl` to your CV, e.g. put `cv.pdf` in `public/` and use `"/cv.pdf"`).

Re-extract frames after changing the video:
```bash
ffmpeg -i assets/uservideo.mp4 -vf "scale=1280:-2" -c:v libwebp -quality 72 public/frames/frame_%04d.webp
```

## Contact form → Slack
The form posts to `/api/contact`, handled by `worker/index.ts`, which forwards it to a Slack
incoming webhook. The webhook URL is a secret and never reaches the browser:
- local (`npm run preview`): `SLACK_WEBHOOK_URL=...` in `.dev.vars` (git-ignored)
- live: `npx wrangler secret put SLACK_WEBHOOK_URL` (once), then `npm run deploy`

Note: `npm run dev` (next dev) has no Worker, so the form only works under `npm run preview` or live.
