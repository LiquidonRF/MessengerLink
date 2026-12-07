import { sleep } from './sleep.js';

export async function withTimeout(work: Promise<unknown>, timeoutMs: number): Promise<boolean> {
    return Promise.race([work.then(() => false), sleep(timeoutMs).then(() => true)]);
}