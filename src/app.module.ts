import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { LoggerModule } from './logger/logger.module.js';
import { RedisModule } from './redis/redis.module.js';
import { TelegramModule } from './telegram/telegram.module.js';
import { UserModule } from './user/user.module.js';
import { MaxModule } from './max/max.module.js';
import { LinkModule } from './link/link.module.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    LoggerModule,
    RedisModule,
    TelegramModule,
    UserModule,
    MaxModule,
    LinkModule
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
