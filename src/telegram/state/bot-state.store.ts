import { Inject, Injectable } from "@nestjs/common";
import { RedisService } from "../../redis/redis.service.js";
import { ConfigService } from "@nestjs/config";
import { parseTtlMs, type TypedConfigService } from "../../config/app.configuration.js";

export const BOT_STATES = {
    awaitingLoginKey: 'awaiting_login_key',
} as const;

export type BotState = (typeof BOT_STATES)[keyof typeof BOT_STATES];

const STATE_KEY_PREFIX = 'telegram:state';

const DEFAULT_STATE_TTL = '1h';

@Injectable()
export class BotStateStore {
    private readonly ttlMs: number;

    constructor(
        private readonly redisService: RedisService,
        @Inject(ConfigService) config: TypedConfigService
    ) {
        this.ttlMs = parseTtlMs(config.get('app.bots.telegram.state', { infer: true }).ttl ?? DEFAULT_STATE_TTL);
    }

    private key(userId: number): string {
        return `${STATE_KEY_PREFIX}:${userId}`;
    }

    async set(userId: number, state: BotState): Promise<void> {
        await this.redisService.client.set(this.key(userId), state, 'PX', this.ttlMs);
    }

    async pop(userId: number): Promise<BotState | null> {
        const value = await this.redisService.client.getdel(this.key(userId));
        return (value as BotState | null) ?? null;
    }

    async get(userId: number): Promise<BotState | null> {
        const value = await this.redisService.client.get(this.key(userId));
        return (value as BotState | null) ?? null;
    }

    async clear(userId: number): Promise<void> {
        await this.redisService.client.del(this.key(userId));
    }
}