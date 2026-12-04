import { registerAs } from "@nestjs/config";
import { ConfigService } from "@nestjs/config";

export interface AppConfiguration {
    nodeEnv: 'development' | 'production';
    logLevel: string;

    database: {
        url: string;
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
        }
    }
})