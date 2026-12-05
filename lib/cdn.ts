/**
 * Frames and images are served from the CDN (Cloudflare R2 public bucket / custom domain).
 * Set NEXT_PUBLIC_CDN_URL in .env.production (e.g. https://cdn.example.com); it is baked in at
 * build time. Empty = served from this site's own /public folder (local dev).
 */
export const CDN_URL = (process.env.NEXT_PUBLIC_CDN_URL ?? "").replace(/\/+$/, "");

/** "/frames/hd/h_0001.webp" -> "https://cdn.../frames/hd/h_0001.webp" */
export const cdn = (path: string) => CDN_URL + path;
