import { describe, expect, it, vi } from 'vitest';

import { fetchWithRetry } from './fetch-with-retry.js';

const response = (status, statusText) => ({ ok: status === 200, status, statusText, body: { cancel: vi.fn() } });

describe('fetchWithRetry', () => {
    it('returns the first successful response', async () => {
        const fetch = vi.fn().mockResolvedValue(response(200, 'OK'));
        await expect(fetchWithRetry('https://example.test/ktlint', { fetch, delay: 0 })).resolves.toMatchObject({ status: 200 });
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('retries an error status and a network error', async () => {
        const expired = response(618, 'jwt:expired');
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(expired)
            .mockRejectedValueOnce(new Error('fetch failed'))
            .mockResolvedValueOnce(response(200, 'OK'));
        await expect(fetchWithRetry('https://example.test/ktlint', { fetch, delay: 0 })).resolves.toMatchObject({ status: 200 });
        expect(fetch).toHaveBeenCalledTimes(3);
        expect(expired.body.cancel).toHaveBeenCalled();
    });

    it('asks for a fresh redirect on each retry', async () => {
        const fetch = vi.fn().mockResolvedValueOnce(response(618, 'jwt:expired')).mockResolvedValueOnce(response(200, 'OK'));
        await fetchWithRetry('https://example.test/ktlint', { fetch, delay: 0 });
        expect(fetch.mock.calls[0][0]).toBe('https://example.test/ktlint');
        expect(fetch.mock.calls[1][0]).toMatch(/^https:\/\/example\.test\/ktlint\?retry=\d+$/);
    });

    it('reports the last failure after the last attempt', async () => {
        const fetch = vi.fn().mockResolvedValue(response(618, 'jwt:expired'));
        await expect(fetchWithRetry('https://example.test/ktlint', { fetch, delay: 0 })).rejects.toThrow(
            'jwt:expired (618), after 3 attempts',
        );
        expect(fetch).toHaveBeenCalledTimes(3);
    });
});
