import { Logger } from "@nestjs/common";
import { Context } from "grammy";
import { LinkService } from "../../link/link.service.js";
import { chatKeyboard } from "../keyboards/link.keyboards.js";
import { renderChatsMessage } from "../../link/link.helpers.js";
import { runThrottledEdit } from "../../common/throtledEdit/throtled-edit.js";
import { AccountNotFoundError } from "../../user/types.js";
import { ChatAlreadyCreatedError, LinkAlreadyCreatedError } from "../../link/types.js";

export async function ackCallback(ctx: Context): Promise<void> {
    try {
        await ctx.answerCallbackQuery({});
    } catch {}
}

export async function sendChatsList(
    ctx: Context,
    linkService: LinkService,
    logger: Logger,
    page = 1
): Promise<void> {
    const userCtx = ctx.from;
    if (!userCtx) {
        logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
        await ctx.reply('⚠️ Could not identify the user');
        return;
    }

    const result = await linkService.getChatsList(userCtx.id, 'Telegram', page);
    const keyboard = chatKeyboard(result);

    await ctx.reply(renderChatsMessage(result), {
        reply_markup: keyboard ? keyboard : undefined
    });
}

export async function editChatsList(
    ctx: Context,
    linkService: LinkService,
    logger: Logger,
    page = 1
): Promise<void> {
    const userCtx = ctx.from;
    if (!userCtx) {
        logger.warn(`Cannot get userId in chat: ${ctx.chatId}`);
        await ctx.reply('⚠️ Could not identify the user');
        return;
    }
    const chatId = ctx.chatId;
    if (!chatId) {
        logger.warn(`Cannot get chatId for user: ${userCtx.id}`);
        await ctx.reply('⚠️ Could not identify the chat');
        return;
    }

    await runThrottledEdit(String(chatId), logger, async () => {
        const result = await linkService.getChatsList(userCtx.id, 'Telegram', page);
        const keyboard = chatKeyboard(result);

        await ctx.editMessageText(renderChatsMessage(result),
            {
                reply_markup: keyboard ? keyboard : undefined,   
            }
        )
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