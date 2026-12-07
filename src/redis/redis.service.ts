import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { TypedConfigService } from '../config/app.configuration.js';
import { createRedisClient, RedisClient } from './redis.client.js';

@Injectable()
export class RedisService implements OnModuleDestroy {
    private readonly logger = new Logger(RedisService.name);
    readonly client: RedisClient;

    constructor(@Inject(ConfigService) config: TypedConfigService) {
        const redisConfig = config.get('app.redis', { infer: true });
        const client = createRedisClient(redisConfig);

        this.client = client;

        this.logger.log(`Redis standalone: ${redisConfig.url}`);

        this.client.on('error', (error) => {
            this.logger.error(`Redis error: ${error.message}`);
        })
        this.client.on('connect', () => {
            this.logger.debug('Redis connected');
        })
    }

    async onModuleDestroy() {
        await this.client.quit().catch(() => this.client.disconnect());
    }
}
