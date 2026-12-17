import { Logger } from "@nestjs/common";

/** Min interval between same message edit (ms) */
const EDIT_THROTTLE_MS = 300;

/** Pause before retry edit after fail */
const EDIT_RETRY_MS = 500;

const editChains = new Map<string, Promise<unknown>>();
const lastEdit = new Map<string, number>();

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function runThrottledEdit(
    key: string,
    logger: Logger,
    edit: () => Promise<void>
): Promise<void> {
    const tail = editChains.get(key) ?? Promise.resolve();

    const next = tail.then(async () => {
        const wait = Math.max(EDIT_THROTTLE_MS - (Date.now() - (lastEdit.get(key) ?? 0)), 0);
        if (wait > 0) {
            await sleep(wait);
        }

        lastEdit.set(key, Date.now());

        try {
            await edit();
        } catch(firstError) {
            logger.warn(
                `Message edit failed, try retry: key=${key}`,
                firstError instanceof Error ? firstError.stack : String(firstError)
            );
            await sleep(EDIT_RETRY_MS);

            try {
                await edit();
            } catch(secondError) {
                logger.warn(
                    `Second message edit failed, skip: key=${key}`,
                    secondError instanceof Error ? secondError.stack : String(secondError)
                );
            }
        }
    });

    editChains.set(
        key,
        next.finally(() => {
            if (editChains.get(key) === next) {
                editChains.delete(key);
                lastEdit.delete(key);
            }
        })
    )

    return next;
}