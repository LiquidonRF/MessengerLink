import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { BotStateStore } from "../state/bot-state.store.js";
import { Bot } from "grammy";
import { UserService } from "../../user/user.service.js";

@Injectable()
export class LoginHandler implements Handler {
    private readonly logger: Logger = new Logger(LoginHandler.name);

    constructor(
        private readonly stateStore: BotStateStore,
        private readonly userService: UserService
    ) {}

    register(bot: Bot): void {
        bot.command(OperationTrigger.Login, async (ctx) => {
            const userCtx = ctx.from;
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.answerCallbackQuery('Cannot get your id( Try later');
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const messengerUser = await this.userService.getMessengerUserById(userCtx.id, 'Telegram');
            if (messengerUser) {
                await ctx.reply('Already registered');
                return;
            }
            
            await this.stateStore.set(userCtx.id, 'awaiting_login_key');
            await ctx.reply('Send your login key. To cancel — send the /cancel command');
        })

        this.logger.log('Telegram bot LoginHandler registered');
    }
}