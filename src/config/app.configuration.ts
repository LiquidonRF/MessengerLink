import { registerAs } from "@nestjs/config";
import { ConfigService } from "@nestjs/config";

export interface AppConfiguration {
    nodeEnv: 'development' | 'production';
    logLevel: string;

    database: {
        url: string;
    }

    redis: {
        url: string;
        user?: string;
        pass?: string;
    }

    bots: {
        telegram: {
            token: string;

            pollingOptions: {
                limit?: number;
                timeout?: number;
                dropPendingUpdates?: boolean;
            }
        }
    }

    shutdown: {
        timeoutMs: number;
    }
}

export type TypedConfigService = ConfigService<{ app: AppConfiguration }, true>

export const appConfiguration = registerAs('app', (): AppConfiguration => {
    const env = process.env as Record<string, string | undefined>;

    return {
        nodeEnv: (env.NODE_ENV as AppConfiguration['nodeEnv']) ?? 'development',
        logLevel: env.LOG_LEVEL ?? 'debug',

        database: {
            url: env.DATABASE_URL ?? '',
        },

        redis: {
            url: env.REDIS_URL ?? '',
            user: env.REDIS_USER || undefined,
            pass: env.REDIS_PASSWORD || undefined,
        },

        bots: {
            telegram: {
                token: env.TELEGRAM_BOT_TOKEN ?? '',

                pollingOptions: {
                    limit: env.TELEGRAM_BOT_POLLING_UPDATE_LIMIT ? Number(env.TELEGRAM_BOT_POLLING_UPDATE_LIMIT) : undefined,
                    timeout: env.TELEGRAM_BOT_POLLING_TIMEOUT ? Number(env.TELEGRAM_BOT_POLLING_TIMEOUT) : undefined,
                    dropPendingUpdates: env.TELEGRAM_BOT_POLLING_DROP_PENDING === 'true' || env.TELEGRAM_BOT_POLLING_DROP_PENDING === '1',
                }
            }
        },

        shutdown: {
            timeoutMs: env.SHUTDOWN_TIMEOUT_MS ? Number(env.SHUTDOWN_TIMEOUT_MS) : 10_000
        }
    }
})