import posthog from 'posthog-js';

let initialized = false;

export function initAnalytics(): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key) return;
  if (!getConsent()) return;

  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST ?? 'https://us.i.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false, // Privacy-first: only explicit events
    persistence: 'localStorage',
    person_profiles: 'identified_only',
    loaded: () => { initialized = true; },
  });
}

export function track(event: string, properties?: Record<string, unknown>): void {
  if (!initialized) return;
  posthog.capture(event, properties);
}

export function identify(userId: string, traits?: Record<string, unknown>): void {
  if (!initialized) return;
  posthog.identify(userId, traits);
}

export function resetAnalytics(): void {
  if (!initialized) return;
  posthog.reset();
}

// Consent management (DPDP)
const CONSENT_KEY = 'nearnow-consent-v1';

export function getConsent(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(CONSENT_KEY) === 'granted';
}

export function setConsent(granted: boolean): void {
  window.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  if (granted && !initialized) initAnalytics();
}

export function hasDecidedConsent(): boolean {
  if (typeof window === 'undefined') return true;
  return window.localStorage.getItem(CONSENT_KEY) !== null;
}

export const EVENTS = {
  AUTH_OTP_REQUESTED: 'auth.otp_requested',
  AUTH_OTP_VERIFIED: 'auth.otp_verified',
  AUTH_LINKEDIN_STARTED: 'auth.linkedin_started',
  ONBOARDING_COMPLETED: 'onboarding.completed',
  LOCATION_ACTIVATED: 'location.activated',
  LOCATION_DEACTIVATED: 'location.deactivated',
  ROOM_CREATED: 'room.created',
  ROOM_JOINED: 'room.joined',
  ROOM_LEFT: 'room.left',
  CHAT_SENT: 'chat.sent',
  USER_BLOCKED: 'user.blocked',
  REPORT_SUBMITTED: 'report.submitted',
  PUSH_ENABLED: 'push.enabled',
  REFERRAL_SHARED: 'referral.shared',
} as const;
