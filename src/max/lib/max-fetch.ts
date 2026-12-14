import { rootCertificates } from 'node:tls';
import { Agent, fetch as undiciFetch } from 'undici';
import { RUSSIAN_TRUSTED_ROOT_CA } from './russian-ca.js';

const maxTlsAgent = new Agent({
    connect: {
        ca: [...rootCertificates, RUSSIAN_TRUSTED_ROOT_CA],
    },
});

export const maxFetch: typeof globalThis.fetch = (input, init) => {
    const undiciInit = {
        ...init,
        dispatcher: maxTlsAgent,
    } as unknown as Parameters<typeof undiciFetch>[1];

    return undiciFetch(
        input as Parameters<typeof undiciFetch>[0],
        undiciInit,
    ) as unknown as Promise<Response>;
};

export async function closeMaxFetchAgent(): Promise<void> {
    await maxTlsAgent.close();
}
