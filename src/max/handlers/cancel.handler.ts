import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { getUserCtx } from "./helpers.js";
import { BotStateStore } from "../state/bot-state.store.js";

@Injectable()
export class CancelHandler implements Handler {
    private readonly logger: Logger = new Logger(CancelHandler.name);

    constructor(private readonly stateStore: BotStateStore) {}

    register(bot: Bot): void {
        bot.command(OperationTrigger.Cancel, async (ctx) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            await this.stateStore.clear(userCtx.user_id);
        });

        this.logger.log('Max bot CancelHandler registered');
    }
}