import { Module, Provider } from '@nestjs/common';
import { MaxService } from './max.service.js';
import { RedisModule } from '../redis/redis.module.js';
import { UserModule } from '../user/user.module.js';
import { Handler, BOT_HANDLERS } from './handlers/types.js';
import { BOT_HANDLER_CLASSES } from './handlers/index.js';
import { BotStateStore } from './state/bot-state.store.js';
import { LinkModule } from '../link/link.module.js';

const botHandlersProvider: Provider = {
  provide: BOT_HANDLERS,
  useFactory: (...handlers: Handler[]) => handlers,
  inject: BOT_HANDLER_CLASSES
}

@Module({
  imports: [
    RedisModule,
    UserModule,
    LinkModule,
  ],
  providers: [
    MaxService,
    ...BOT_HANDLER_CLASSES,
    botHandlersProvider,
    BotStateStore
  ]
})
export class MaxModule {}
