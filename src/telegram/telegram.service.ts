import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfiguration, TypedConfigService } from '../config/app.configuration.js';
import { Bot } from 'grammy';
import { BOT_HANDLERS, Handler, OperationTrigger } from './handlers/types.js';
import { BotCommand } from 'grammy/types';
import { Logger } from 'nestjs-pino';

const BOT_COMMANDS: BotCommand[] = [
    { command: OperationTrigger.CreateLoginKey, description: 'Creates new login key or returns created' },
    { command: OperationTrigger.Cancel, description: 'Cancel current operation' },
    { command: OperationTrigger.Info, description: 'Show account info' },
    { command: OperationTrigger.Login, description: 'Link this messenger to an account using a login key' },
    { command: OperationTrigger.AddChat, description: 'Add chat to your account' },
    { command: OperationTrigger.ChatsList, description: 'Show available chats' },
];

@Injectable()
export class TelegramService implements OnModuleInit, OnModuleDestroy {
    private readonly logger: Logger;
    private bot?: Bot;

    constructor(
        logger: Logger,
        @Inject(ConfigService) private readonly config: TypedConfigService,
        @Inject(BOT_HANDLERS) private readonly handlers: Handler[]
    ) {
        this.logger = logger;
    }
    
    async onModuleInit() {
        const telegramConfig = this.config.get('app.bots.telegram', { infer: true });
        if (telegramConfig.disabled) {
            return;
        }
        const bot = new Bot(telegramConfig.token);
        
        bot.catch((error) => {
            this.logger.error(
                error instanceof Error ? error.stack : String(error),
                'Unhandled error in telegram bot'
            );
        })

        for (let handler of this.handlers) {
            handler.register(bot);
        }
        
        this.bot = bot;

        await this.registerCommands(bot);

        this.startPolling(bot, telegramConfig.pollingOptions);
    }

    async onModuleDestroy() {
        if (!this.bot) {
            return;
        }

        try {
            this.bot.stop();
        } catch {}
    }

    private async registerCommands(bot: Bot): Promise<void> {
        try {
            await bot.api.setMyCommands(BOT_COMMANDS);
            this.logger.log('Telegram bot commands registered');
        } catch(error) {
            this.logger.warn(`Failed to register telegram bot commands: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    private startPolling(
        bot: Bot, polingOptions: AppConfiguration['bots']['telegram']['pollingOptions']
    ): void {
        void bot.start(polingOptions).then(() => {
            this.logger.log('Telegram bot polling stopped');
        }).catch((error: unknown) => {
            this.logger.error(
                error instanceof Error ? error.message : String(error),
                'Telegram bot polling ended with error'
            );
        });
        this.logger.log('Telegram bot started');
    }
}
