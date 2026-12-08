// components/ConsentBanner.tsx
//
// Cookie banner + GA4 loader, gated on user consent. UK PECR/GDPR:
// analytics cookies are non-essential and must not load before the
// visitor opts in. The GA4 <Script> tags render only once the stored
// consent is 'accepted'. Without a gaId nothing loads and no banner shows.
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { siteConfig } from '@/data/site';

const STORAGE_KEY = 'cookie-consent-v1';
type Consent = 'accepted' | 'rejected' | null;

function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'accepted' || v === 'rejected' ? v : null;
  } catch {
    return null;
  }
}

function writeConsent(value: Exclude<Consent, null>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // localStorage unavailable (private mode etc.); the choice lasts this visit only
  }
}

export function ConsentBanner() {
  const [consent, setConsent] = useState<Consent>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConsent(readConsent());
  }, []);

  if (!siteConfig.gaId) return null;

  const choose = (value: Exclude<Consent, null>) => {
    writeConsent(value);
    setConsent(value);
  };

  return (
    <>
      {consent === 'accepted' && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${siteConfig.gaId}`}
            strategy="afterInteractive"
          />
          <Script id="gtag-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${siteConfig.gaId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      )}

      {mounted && consent === null && (
        <div
          role="region"
          aria-label="Cookie notice"
          className="pointer-events-none fixed inset-x-0 bottom-3 z-50 px-3 md:bottom-4 md:px-4"
        >
          <div className="pointer-events-auto mx-auto flex max-w-2xl flex-col gap-3 rounded-lg border border-ink-200 bg-paper-50 p-4 shadow-2xl sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <p className="flex-1 text-sm leading-relaxed text-ink-700">
              We use a small cookie to remember this choice. With your permission we would also
              like to use Google Analytics to see which pages are useful. No advertising and no
              cross-site tracking.{' '}
              <Link href="/privacy/" className="font-semibold text-ink-900 underline underline-offset-2">
                Privacy policy
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => choose('rejected')}
                className="flex-1 rounded-full border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900 sm:flex-none"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => choose('accepted')}
                className="flex-1 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 sm:flex-none"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
