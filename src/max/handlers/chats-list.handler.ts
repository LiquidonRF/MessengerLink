import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot } from "@maxhub/max-bot-api-client-ts";
import { LinkService } from "../../link/link.service.js";
import { replyLinkError, sendChatsList } from "./link.helpers.js";

@Injectable()
export class ChatsListHandler implements Handler {
    private readonly logger: Logger = new Logger(ChatsListHandler.name);

    constructor(private readonly linkService: LinkService) {}
    
    register(bot: Bot): void {
        bot.command(OperationTrigger.ChatsList, async (ctx) => {
            try {
                await sendChatsList(ctx, this.linkService, this.logger);
            } catch(error) {
                await replyLinkError(ctx, this.logger, error);
            }
        });

        this.logger.log('Max bot ChatsListHandler registered');
    }
}