import { setTimeout as sleep } from 'node:timers/promises';

/**
 * Fetches a URL, retrying when the request fails or returns an error status.
 * github.com caches the redirect of a release download, including its signed URL, which can expire before the cache
 * does. Retries add a unique query parameter to get a fresh redirect.
 */
export async function fetchWithRetry(url, { attempts = 3, delay = 2000, fetch = globalThis.fetch } = {}) {
    let failure;
    for (let attempt = 1; attempt <= attempts; attempt++) {
        const attemptUrl = attempt === 1 ? url : `${url}${url.includes('?') ? '&' : '?'}retry=${Date.now()}`;
        try {
            const response = await fetch(attemptUrl);
            if (response.ok) {
                return response;
            }
            await response.body?.cancel();
            failure = `${response.statusText} (${response.status})`;
        } catch (error) {
            failure = error.message;
        }
        if (attempt < attempts) {
            await sleep(delay * attempt);
        }
    }
    throw new Error(`${failure}, after ${attempts} attempts`);
}
