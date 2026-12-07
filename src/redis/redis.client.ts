import { Redis, type RedisOptions } from "ioredis";

export interface RedisConnectionConfig {
    url: string;
    user?: string;
    pass?: string;
}

export interface CreateRedisClientOptions {
    lazyConnect?: boolean;
}

export type RedisClient = Redis;

export function createRedisClient(
    settings: RedisConnectionConfig,
    options?: CreateRedisClientOptions
): RedisClient {
    const lazy = options?.lazyConnect ? { lazyConnect: true } : {};

    const retryStrategy = (times: number): number => Math.min(times * 500, 10_000);
    const auth = { username: settings.user, password: settings.pass };

    const common: RedisOptions = {
        ...lazy,
        maxRetriesPerRequest: null,
        retryStrategy,
        ...auth
    }

    return new Redis(settings.url, common);
}