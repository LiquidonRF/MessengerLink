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

        shutdown: {
            timeoutMs: env.SHUTDOWN_TIMEOUT_MS ? Number(env.SHUTDOWN_TIMEOUT_MS) : 10_000
        }
    }
})