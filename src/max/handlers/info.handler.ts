import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { UserService } from "../../user/user.service.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { getUserCtx } from "./helpers.js";

@Injectable()
export class InfoHandler implements Handler {
    private readonly logger: Logger = new Logger(InfoHandler.name);

    constructor(private readonly userService: UserService) {}

    register(bot: Bot): void {
        bot.command(OperationTrigger.Info, async (ctx) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const account = await this.userService.getAccountInfo(userCtx.user_id, 'Max');
            if (!account) {
                await ctx.reply(`Please register or login before use this command`);
                return;
            }

            const messengersString = account.userMessengers.map((um) => `Messenger: ${um.messengerType}, UserId: ${um.userId}\n`);

            await ctx.reply(`Your account id: ${account.accountId}\n\nConnected messengers:\n`.concat(...messengersString));
        });

        this.logger.log(`Max bot InfoHandler registered`);
    }
}