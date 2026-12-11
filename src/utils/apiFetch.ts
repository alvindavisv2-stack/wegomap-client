import { cache } from 'react';
import { API_URL } from '@/config';

const API_TIMEOUT_MS = 5000;
const RETRY_DELAY_MS = 500;

// Server-side GET for metadata/layout data. Never throws and never hangs: a timeout, network error, error status,
// non-JSON body or { success: false } all give null, so the caller falls back to its default content.
// A refused or dropped connection ("fetch failed", e.g. the API is just restarting) is retried once.
// Wrapped in React cache() because passing an abort signal turns off Next's own per-request fetch memoization.
export const fetchApi = cache(async (path: string): Promise<any> => {
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const res = await fetch(`${API_URL}${path}`, {
                next: { revalidate: 60 },
                signal: AbortSignal.timeout(API_TIMEOUT_MS),
            });
            if (!res.ok) {
                console.warn(`API ${path} returned HTTP ${res.status}`);
                return null;
            }
            const json = await res.json();
            return json?.success ? json.data ?? null : null;
        } catch (err: any) {
            if (err?.name === 'TypeError' && attempt === 1) {
                await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
                continue;
            }
            console.warn(`API ${API_URL}${path} failed: ${err?.cause?.code || err?.name || err}`);
            return null;
        }
    }
    return null;
});
