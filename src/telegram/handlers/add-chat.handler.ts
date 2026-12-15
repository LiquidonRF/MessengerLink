import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot } from "grammy";
import { LinkService } from "../../link/link.service.js";
import { ChatAlreadyCreatedError } from "../../link/types.js";
import { replyUserError } from "./helpers.js";

@Injectable()
export class AddChatHandler implements Handler {
    private readonly logger: Logger = new Logger(AddChatHandler.name);

    constructor(private readonly linkService: LinkService) {}
    
    register(bot: Bot): void {
        bot.command(OperationTrigger.AddChat, async (ctx) => {
            const userCtx = ctx.from;
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('Cannot get your id( Try later');
                return;
            }

            const chat = ctx.chat;
            if (!chat) {
                this.logger.warn(`Cannot get chatId for user: ${userCtx.id}`);
                await ctx.reply('Cannot get your chatId( Try later');
                return;
            }

            try {
                await this.linkService.createChat(userCtx.id, 'Telegram', chat.id, chat.type === 'private');
                await ctx.reply('Chat added to your account');
            } catch(error) {
                if (error instanceof ChatAlreadyCreatedError) {
                    await ctx.reply('This chat already addred');
                    return;
                }
                await replyUserError(ctx, this.logger, error);
            }
        });

        this.logger.log('Telegram bot AddChatHandler registered');
    }
}