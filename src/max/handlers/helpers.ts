import { Context } from "@maxhub/max-bot-api-client-ts";
import { Logger } from "@nestjs/common";
import { AccountAlreadyCreatedError } from "../../user/types.js";
import { UserCtx } from "./types.js";

export async function replyUserError(
    ctx: Context,
    logger: Logger,
    error: unknown,
    isCallbackQuery: boolean = false
): Promise<void> {
    if (error instanceof AccountAlreadyCreatedError) {
        if (isCallbackQuery) {
            await ctx.answerOnCallback({
                message: {
                    text: 'You alreay registered and logged in',
                },
            });
        }
        await ctx.reply('You alreay registered and logged in');
        return;
    }
        
    logger.error(
        `Got error with User module: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
    );
    if (isCallbackQuery) {
        await ctx.answerOnCallback({
            message: {
                text: 'Somthing goes wrong( Try later',
            },
        });
    }
    await ctx.reply(`Somthing goes wrong( Try later`);
}

export function getUserCtx(ctx: Context): UserCtx | undefined {
    const update = ctx.update as {
        user?: unknown;
        callback?: { user?: unknown };
        message?: { sender?: unknown };
    }

    if (isSender(update.user)) {
        return update.user;
    }

    if (isSender(update.callback?.user)) {
        return update.callback.user;
    }

    if (isSender(update.message?.sender)) {
        return update.message.sender;
    }

    return undefined;
}

function isSender(value: unknown): value is UserCtx {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as SenderLike).user_id === 'number'
    );
}

interface SenderLike {
    user_id?: unknown;
}
