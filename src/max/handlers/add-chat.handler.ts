import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { LinkService } from "../../link/link.service.js";
import { ChatAlreadyCreatedError } from "../../link/types.js";
import { getUserCtx, replyUserError } from "./helpers.js";

@Injectable()
export class AddChatHandler implements Handler {
    private readonly logger: Logger = new Logger(AddChatHandler.name);

    constructor(private readonly linkService: LinkService) {}
    
    register(bot: Bot): void {
        bot.command(OperationTrigger.AddChat, async (ctx) => {
            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const chatId = ctx.chatId;
            if (!chatId) {
                this.logger.warn(`Cannot get chatId for user: ${userCtx.user_id}`);
                await ctx.reply('Cannot get your chatId( Try later');
                return;
            }
            const chat = await ctx.getChat(chatId);

            try {
                await this.linkService.createChat(userCtx.user_id, 'Max', chatId, chat.type === 'dialog');
                await ctx.reply('Chat added to your account');
            } catch(error) {
                if (error instanceof ChatAlreadyCreatedError) {
                    await ctx.reply('This chat already addred');
                    return;
                }
                await replyUserError(ctx, this.logger, error);
            }
        });

        this.logger.log('Max bot AddChatHandler registered');
    }
}