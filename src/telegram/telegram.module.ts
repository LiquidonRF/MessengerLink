import { Module, Provider } from '@nestjs/common';
import { RedisModule } from '../redis/redis.module.js';
import { TelegramService } from './telegram.service.js';
import { BOT_HANDLERS, type Handler } from './handlers/types.js';
import { BOT_HANDLER_CLASSES } from './handlers/index.js';
import { UserModule } from '../user/user.module.js';
import { BotStateStore } from './state/bot-state.store.js';
import { LinkModule } from '../link/link.module.js';

export const handlersProvider: Provider = {
    provide: BOT_HANDLERS,
    useFactory: (...handlers: Handler[]) => handlers,
    inject: BOT_HANDLER_CLASSES,
}

@Module({
    imports: [
        RedisModule,
        UserModule,
        LinkModule,
    ],
    providers: [
        TelegramService,
        ...BOT_HANDLER_CLASSES,
        handlersProvider,
        BotStateStore,
    ]
})
export class TelegramModule {}
