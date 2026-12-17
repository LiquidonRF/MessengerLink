import { Context } from "@maxhub/max-bot-api-client-ts";
import { getUserCtx } from "./helpers.js";
import { Logger } from "@nestjs/common";
import { AccountNotFoundError } from "../../user/types.js";
import { ChatAlreadyCreatedError, LinkAlreadyCreatedError } from "../../link/types.js";
import { LinkService } from "../../link/link.service.js";
import { chatKeyboard } from "../keyboards/link.keyboards.js";
import { renderChatsMessage } from "../../link/link.helpers.js";
import { runThrottledEdit } from "../../common/throtledEdit/throtled-edit.js";

export async function ackCallback(ctx: Context): Promise<void> {
    try {
        if (ctx.callback?.callback_id) {
            await ctx.answerOnCallback({});
        }
    } catch {}
}


/** Send new message with chats list to user*/
export async function sendChatsList(
    ctx: Context,
    linkService: LinkService,
    logger: Logger,
    page = 1
): Promise<void> {
    const userCtx = getUserCtx(ctx);
    if (!userCtx) {
        logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
        await ctx.reply('⚠️ Could not identify the user');
        return;
    }

    const result = await linkService.getChatsList(userCtx.user_id, 'Max', page);
    const keyboard = chatKeyboard(result);

    await ctx.reply(
        renderChatsMessage(result),
        {
            attachments: keyboard ? [keyboard] : undefined
        }
    );
}

export async function editChatsList(
    ctx: Context,
    linkService: LinkService,
    logger: Logger,
    page = 1
): Promise<void> {
    const userCtx = getUserCtx(ctx);
    if (!userCtx) {
        logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
        await ctx.reply('⚠️ Could not identify the user');
        return;
    }

    await runThrottledEdit(String(ctx.chatId), logger, async () => {
        const result = await linkService.getChatsList(userCtx.user_id, 'Max', page);
        const keyboard = chatKeyboard(result);

        await ctx.editMessage({
            text: renderChatsMessage(result),
            attachments: keyboard ? [keyboard] : undefined
        });
    });
}

export async function replyLinkError(
    ctx: Context,
    logger: Logger,
    error: unknown
): Promise<void> {
    if (error instanceof AccountNotFoundError) {
        await ctx.reply('⚠️ Register or login first - /start command');
        return;
    } else if (error instanceof ChatAlreadyCreatedError) {
        await ctx.reply('⚠️ Chat already added to your account. Open /chatslist to see actual list');
        return;
    } else if (error instanceof LinkAlreadyCreatedError) {
        await ctx.reply('⚠️ This ChatLink already created. Open /linkslist to see actual list');
        return;
    }
        
    logger.error(
        `Got error with Link module: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
    );
    await ctx.reply(`😕 Somthing goes wrong. Try later`);
}
