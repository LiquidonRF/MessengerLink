import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { LoggerModule } from './logger/logger.module.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    LoggerModule
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
