import { registerAs } from "@nestjs/config";

export interface AppConfiguration {
    nodeEnv: 'development' | 'production';
    logLevel: string;
}

export const appConfiguration = registerAs('app', (): AppConfiguration => {
    const env = process.env as Record<string, string | undefined>;

    return {
        nodeEnv: (env.NODE_ENV as AppConfiguration['nodeEnv']) ?? 'development',
        logLevel: env.LOG_LEVEL ?? 'debug',
    }
})