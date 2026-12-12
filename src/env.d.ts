/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" runs the portal on built-in sample data (no Supabase). Never set in production. */
  readonly VITE_PORTAL_MOCK?: string;
  /** Public address of the site (canonical and share links, certificate QR codes). */
  readonly VITE_SITE_URL?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}
