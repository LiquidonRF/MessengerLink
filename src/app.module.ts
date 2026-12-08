import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { LoggerModule } from './logger/logger.module.js';
import { RedisModule } from './redis/redis.module.js';
import { TelegramModule } from './telegram/telegram.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    LoggerModule,
    RedisModule,
    TelegramModule,
    UserModule
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
