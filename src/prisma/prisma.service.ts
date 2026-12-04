import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { ConfigService } from '@nestjs/config';
import type { TypedConfigService } from '../config/app.configuration.js';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
    extends PrismaClient
    implements OnModuleInit, OnModuleDestroy
{
    constructor(@Inject(ConfigService) config: TypedConfigService) {
        const { url } = config.get('app.database', { infer: true });
        
        super({ adapter: new PrismaPg({ connectionString: url }) });
    }

    async onModuleInit(): Promise<void> {
        this.$connect();
    }

    async onModuleDestroy(): Promise<void> {
        this.$disconnect();
    }
}
