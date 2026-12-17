import { Injectable, Logger } from "@nestjs/common";
import { Handler } from "./types.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { LinkService } from "../../link/link.service.js";
import { getUserCtx } from "./helpers.js";
import { ackCallback, editChatsList, replyLinkError } from "./link.helpers.js";

@Injectable()
export class ChatsPageHandler implements Handler {
    private readonly logger: Logger = new Logger(ChatsPageHandler.name);

    constructor(private readonly linkService: LinkService) {}
    
    register(bot: Bot): void {
        bot.action(/^chats:page:(\d+)$/, async (ctx) => {
            await ackCallback(ctx);

            const userCtx = getUserCtx(ctx);
            if (!userCtx) {
                this.logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
                await ctx.reply('⚠️ Could not identify the user');
                return;
            }
            
            const match = ctx.match;

            if (!match) {
                return;
            }

            const [, page] = match;

            try {
                await editChatsList(ctx, this.linkService, this.logger, Number(page));
            } catch(error) {
                await replyLinkError(ctx, this.logger, error);
            }
        });

        this.logger.log('Max bot ChatsPageHandler registered');
    }
}