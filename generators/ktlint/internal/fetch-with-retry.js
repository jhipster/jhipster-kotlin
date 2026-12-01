import { setTimeout as sleep } from 'node:timers/promises';

/**
 * Fetches a URL, retrying when the request fails or returns an error status.
 * GitHub release downloads redirect to a signed URL, and each attempt gets a fresh one.
 */
export async function fetchWithRetry(url, { attempts = 3, delay = 2000, fetch = globalThis.fetch } = {}) {
    let failure;
    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            const response = await fetch(url);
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
