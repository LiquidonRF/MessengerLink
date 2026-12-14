import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot, Keyboard } from "@maxhub/max-bot-api-client-ts";
import { UserService } from "../../user/user.service.js";
import { getUserCtx, replyUserError } from "./helpers.js";

@Injectable()
export class CreateLoginKeyHandler implements Handler {
    private readonly logger: Logger = new Logger(CreateLoginKeyHandler.name);

    constructor(private readonly userService: UserService) {}

    register(bot: Bot): void {
        bot.command(OperationTrigger.CreateLoginKey, async (ctx) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const account = await this.userService.getAccountById(userCtx.user_id, 'Telegram');
            if (!account) {
                await ctx.reply(`Please register or login before use this command`);
                return;
            }

            if (account.loginKey) {
                const keyboard = Keyboard.inlineKeyboard([
                    [Keyboard.button.clipboard('Copy login key', account.loginKey)]
                ]);
                await ctx.reply(
                    `You already has login key: ${account.loginKey}`,
                    {
                        attachments: [keyboard]
                    }
                );
                return;
            } else {
                try {
                    const loginKey = await this.userService.createLoginKey(account.id);
                    const keyboard = Keyboard.inlineKeyboard([
                        [Keyboard.button.clipboard('Copy login key', loginKey)]
                    ]);
                    await ctx.reply(
                        `Login key created: ${loginKey}`,
                        {
                            attachments: [keyboard]
                        }
                    );
                } catch(error) {
                    await replyUserError(ctx, this.logger, error);
                }
                
            }
        })

        this.logger.log('Max bot CreateLoginKeyHandler registered');
    }
}