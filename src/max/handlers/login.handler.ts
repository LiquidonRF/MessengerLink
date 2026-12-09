import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { BotStateStore } from "../state/bot-state.store.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { UserService } from "../../user/user.service.js";
import { getUserCtx } from "./helpers.js";

@Injectable()
export class LoginHandler implements Handler {
    private readonly logger: Logger = new Logger(LoginHandler.name);

    constructor(
        private readonly stateStore: BotStateStore,
        private readonly userService: UserService
    ) {}

    register(bot: Bot): void {
        bot.action(OperationTrigger.Login, async (ctx) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.answerOnCallback({
                    message: {
                        text: 'Cannot get your id( Try later',
                    }
                });
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const messengerUser = await this.userService.getMessengerUserById(userCtx.user_id, 'Max');
            if (messengerUser) {
                await ctx.reply('Already registered');
                return;
            }
            
            await this.stateStore.set(userCtx.user_id, 'awaiting_login_key');
            await ctx.reply('Send your login key. To cancel — send the /cancel command');
        })

        this.logger.log('Max bot LoginHandler registered');
    }
}