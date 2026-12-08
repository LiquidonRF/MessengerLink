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
            
            try {
                await this.userService.register(userCtx.id, 'Telegram');
                await ctx.answerCallbackQuery('You successfuly registered and logged in)');
                await ctx.reply('You successfuly registered and logged in)');
            } catch(error) {
                await replyUserError(ctx, this.logger, error, true);
            }
        });

        this.logger.log('Telegram bot RegisterHandler registered');
    }
}