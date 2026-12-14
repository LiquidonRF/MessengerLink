import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot, InlineKeyboard } from "grammy";
import { UserService } from "../../user/user.service.js";
import { replyUserError } from "./helpers.js";

@Injectable()
export class CreateLoginKeyHandler implements Handler {
    private readonly logger: Logger = new Logger(CreateLoginKeyHandler.name);

    constructor(private readonly userService: UserService) {}

    register(bot: Bot): void {
        bot.command(OperationTrigger.CreateLoginKey, async (ctx) => {
            const userCtx = ctx.from;
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const account = await this.userService.getAccountById(userCtx.id, 'Telegram');
            if (!account) {
                await ctx.reply(`Please register or login before use this command`);
                return;
            }

            if (account.loginKey) {
                const keyboard = new InlineKeyboard()
                    .copyText('Copy login key', account.loginKey);
                await ctx.reply(
                    `You already has login key: ${account.loginKey}`,
                    {
                        reply_markup: keyboard
                    }
                );
                return;
            } else {
                try {
                    const loginKey = await this.userService.createLoginKey(account.id);
                    const keyboard = new InlineKeyboard()
                        .copyText('Copy login key', loginKey);
                    await ctx.reply(
                        `Login key created: ${loginKey}`,
                        {
                            reply_markup: keyboard
                        }
                    );
                } catch(error) {
                    await replyUserError(ctx, this.logger, error);
                }
                
            }
        })

        this.logger.log('Telegram bot CreateLoginKeyHandler registered');
    }
}