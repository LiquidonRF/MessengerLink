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
            disabled: boolean;

            pollingOptions: {
                limit?: number;
                timeout?: number;
                dropPendingUpdates?: boolean;
            }

            state: {
                ttl?: string;
            }
        },

        max: {
            token: string;
            disabled: boolean;

            pollingOptions: {
                retry?: boolean,
            },

            state: {
                ttl?: string;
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
                disabled: env.TELEGRAM_BOT_DISABLED === 'true' || env.TELEGRAM_BOT_DISABLED === '1',

                pollingOptions: {
                    limit: env.TELEGRAM_BOT_POLLING_UPDATE_LIMIT ? Number(env.TELEGRAM_BOT_POLLING_UPDATE_LIMIT) : undefined,
                    timeout: env.TELEGRAM_BOT_POLLING_TIMEOUT ? Number(env.TELEGRAM_BOT_POLLING_TIMEOUT) : undefined,
                    dropPendingUpdates: env.TELEGRAM_BOT_POLLING_DROP_PENDING === 'true' || env.TELEGRAM_BOT_POLLING_DROP_PENDING === '1',
                },
                
                state: {
                    ttl: env.TELEGRAM_BOT_STATE_TTL || undefined,
                },
            },

            max: {
                token: env.MAX_BOT_TOKEN ?? '',
                disabled: env.MAX_BOT_DISABLED === 'true' || env.MAX_BOT_DISABLED === '1',

                pollingOptions: {
                    retry: env.MAX_BOT_POLLING_RETRY ? env.MAX_BOT_POLLING_RETRY === 'true' || env.MAX_BOT_POLLING_RETRY === '1' : undefined,
                },

                state: {
                    ttl: env.TELEGRAM_BOT_STATE_TTL || undefined,
                },
            }
        },

        shutdown: {
            timeoutMs: env.SHUTDOWN_TIMEOUT_MS ? Number(env.SHUTDOWN_TIMEOUT_MS) : 10_000
        }
    }
});

export function parseTtlMs(ttl: string): number {
    const matched = /^(\d+)\s*(ms|[smhd])?$/.exec(ttl);
    if (!matched || matched.length == 0) {
        throw new Error(`Invalid ttl format: ${ttl}. Supported 100ms, 2s, 5m, 3h, 1d or ms number`);
    }
    const ttlMs = Number(matched[1]);
    if (matched.length < 2) {
        return ttlMs;
    }
    const unit = matched[2];
    
    switch (unit) {
        case 'ms':
            return ttlMs;
        case 's':
            return ttlMs * 1_000;
        case 'm':
            return ttlMs * 60_000;
        case 'h':
            return ttlMs * 3_600_000;
        case 'd':
            return ttlMs * 86_400_000;
        default:
            throw new Error(`Invalid ttl unit: ${unit}. Supported ms, s, m, h, d`);
    }
}