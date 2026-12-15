import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { LinkService } from './link.service.js';

@Module({
    imports: [PrismaModule],
    providers: [LinkService],
    exports: [LinkService]
})
export class LinkModule {}
