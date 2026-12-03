import { isLocalMode } from "./local-mode";

// The legacy agenda is an isolated single-shop fixture only, never a SaaS fallback.
export const legacyBookingEnabled = isLocalMode || process.env.NEXT_PUBLIC_LEGACY_BOOKING_ENABLED === "true";
