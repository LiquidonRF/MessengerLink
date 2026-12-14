import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { UserService } from "../../user/user.service.js";
import { getUserCtx, replyUserError } from "./helpers.js";

@Injectable()
export class RegisterHandler implements Handler {
    private readonly logger: Logger = new Logger(RegisterHandler.name);

    constructor(private readonly userService: UserService) {}

    register(bot: Bot): void {
        bot.action(OperationTrigger.Register, async (ctx) => {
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
            const chatId = ctx.chatId;
            if (!chatId) {
                this.logger.warn(`Cannot get userId for user: ${userCtx.user_id}`);
                await ctx.answerOnCallback({
                    message: {
                        text: 'Cannot get your chatId( Try later',
                    }
                });
                await ctx.reply('Cannot get your chatId( Try later');
                return;
            }
            
            try {
                await this.userService.register({
                    userId: userCtx.user_id,
                    messengerType: 'Max',
                    chatId: chatId,
                    username: userCtx.username === null ? undefined : userCtx.username,
                    firstName: userCtx.first_name,
                    lastName: userCtx.last_name,
                    isBot: userCtx.is_bot,
                });
                await ctx.answerOnCallback({
                    message: {
                        text: 'You successfuly registered and logged in)',
                    }
                });
                await ctx.reply('You successfuly registered and logged in)');
            } catch(error) {
                await replyUserError(ctx, this.logger, error, true);
            }
        });

        this.logger.log(`Max bot RegisterHandler registered`);
    }
}