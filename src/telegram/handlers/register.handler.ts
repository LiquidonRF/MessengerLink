import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { UserService } from "../../user/user.service.js";
import { Bot, Context } from "grammy";
import { replyUserError } from "./helpers.js";

@Injectable()
export class RegisterHandler implements Handler {
    private readonly logger: Logger = new Logger(RegisterHandler.name);

    constructor(private readonly userService: UserService) {}

    register(bot: Bot): void {
        bot.callbackQuery(OperationTrigger.Register, async (ctx: Context) => {
            const userCtx = ctx.from;
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.answerCallbackQuery('Cannot get your id( Try later');
                await ctx.reply('Cannot get your id( Try later');
                return;
            }
            const chat = ctx.chat;
            if (!chat) {
                this.logger.warn(`Cannot get chatId for user: ${ctx.from.id}`);
                await ctx.answerCallbackQuery('Cannot get your chatId( Try later');
                await ctx.reply('Cannot get your chatId( Try later');
                return;
            }
            
            try {
                await this.userService.register({
                    userId: userCtx.id,
                    messengerType: 'Telegram',
                    chatId: chat.id,
                    username: userCtx.username,
                    firstName: userCtx.first_name,
                    lastName: userCtx.last_name,
                    isBot: userCtx.is_bot,
                });
                await ctx.answerCallbackQuery('You successfuly registered and logged in)');
                await ctx.reply('You successfuly registered and logged in)');
            } catch(error) {
                await replyUserError(ctx, this.logger, error, true);
            }
        });

        this.logger.log('Telegram bot RegisterHandler registered');
    }
}