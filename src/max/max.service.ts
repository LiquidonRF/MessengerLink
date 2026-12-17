import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Handler, BOT_HANDLERS, OperationTrigger } from './handlers/types.js';
import { Bot } from '@maxhub/max-bot-api-client-ts';
import type { AppConfiguration, TypedConfigService } from '../config/app.configuration.js';
import { ConfigService } from '@nestjs/config';
import { BotCommand } from '@maxhub/max-bot-api-client-ts/types';
import { Logger } from 'nestjs-pino';
import { closeMaxFetchAgent, maxFetch } from './lib/max-fetch.js';

const BOT_COMMANDS: BotCommand[] = [
    { name: OperationTrigger.CreateLoginKey, description: 'Creates new login key or returns created' },
    { name: OperationTrigger.Cancel, description: 'Cancel current operation' },
    { name: OperationTrigger.Info, description: 'Show account info' },
    { name: OperationTrigger.Login, description: 'Link this messenger to an account using a login key' },
    { name: OperationTrigger.AddChat, description: 'Add chat to your account' },
    { name: OperationTrigger.ChatsList, description: 'Show available chats' },
];

@Injectable()
export class MaxService implements OnModuleInit, OnModuleDestroy {
    private readonly logger: Logger;
    private bot: Bot;
    
    constructor(
        logger: Logger,
        @Inject(ConfigService) private readonly config: TypedConfigService,
        @Inject(BOT_HANDLERS) private readonly handlers: Handler[]
    ) {
        this.logger = logger;
    }

    async onModuleInit() {
        const maxConfig = this.config.get('app.bots.max', { infer: true });
        if (maxConfig.disabled) {
            return;
        }
        const bot = new Bot(maxConfig.token, {
            clientOptions: {
                fetch: maxFetch,
            },
        });

        bot.catch((error: unknown) => {
            this.logger.error(
                error instanceof Error ? error.stack : String(error),
                'Unhandled error in max bot'
            );
        })

        for (let handler of this.handlers) {
            handler.register(bot);
        }

        this.bot = bot;

        await this.registerCommands(bot);

        this.startPolling(bot, maxConfig.pollingOptions);
    }

    async onModuleDestroy() {
        if (!this.bot) {
            await closeMaxFetchAgent();
            return;
        }

        try {
            this.bot.stopPolling();
        } catch {}
        await closeMaxFetchAgent();
    }

    private startPolling(bot: Bot, pollingOptions: AppConfiguration['bots']['max']['pollingOptions']): void {
        void bot.start({
            mode: 'polling',
            options: {
                retry: pollingOptions.retry,
            }
        }).then(() => {
            this.logger.log(`Max bot stop polling`);
        }).catch((error: unknown) => {
            this.logger.error(
                error instanceof Error ? error.message : String(error),
                'Max bot polling ended with error'
            );
        });

        this.logger.log(`Max bot started`);
    }

    private async registerCommands(bot: Bot): Promise<void> {
        try {
            await bot.api.setMyCommands(BOT_COMMANDS);
            this.logger.log(`Max bot commands registered`);
        } catch(error) {
            this.logger.warn(`Failed to register max bot commands: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}
