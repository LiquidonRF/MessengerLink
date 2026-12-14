import { Injectable, Logger } from "@nestjs/common";
import { Handler } from "./types.js";
import { UserService } from "../../user/user.service.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { BOT_STATES, BotStateStore } from "../state/bot-state.store.js";
import { getUserCtx, replyUserError } from "./helpers.js";

@Injectable()
export class FsmLoginStateHandler implements Handler {
    private readonly logger: Logger = new Logger(FsmLoginStateHandler.name);

    constructor(
        private readonly stateStore: BotStateStore,
        private readonly userService: UserService
    ) {}

    register(bot: Bot): void {
        bot.on('message_created', async (ctx, next) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                return next();
            }

            const chatId = ctx.chatId;
            if (!chatId) {
                return next();
            }

            const state = await this.stateStore.get(userCtx.user_id);

            if (!state) {
                return next();
            }

            const text = ctx.message.body.text?.trim() ?? undefined;
            if (!text) {
                return next();
            }

            if (state === BOT_STATES.awaitingLoginKey) {
                try {
                    if (!this.validateLoginKey(text)) {
                        await ctx.reply('Invalid login key. Write valid login key');
                        return;
                    }
                    await this.userService.login(
                        text,
                        {
                            userId: userCtx.user_id,
                            messengerType: 'Max',
                            chatId: chatId,
                            username: userCtx.username === null ? undefined : userCtx.username,
                            firstName: userCtx.first_name,
                            lastName: userCtx.last_name,
                            isBot: userCtx.is_bot,
                        }
                    );
                    await this.stateStore.pop(userCtx.user_id);
                    await ctx.reply('Successfuly logged in'); 
                } catch (error) {
                    await replyUserError(ctx, this.logger, error);
                }
                return;
            }

            return next();
        });

        this.logger.log('Max bot FsmLoginStateHandler registered');
    }

    private validateLoginKey(text: string): boolean {
        if (text.length != 64) {
            return false;
        }

        if (!/[0-9a-fA-F]+/.test(text)) {
            return false;
        }
        return true;
    }
}