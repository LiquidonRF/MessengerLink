import { Logger } from "@nestjs/common";
import { Context } from "grammy";
import { AccountAlreadyCreatedError } from "../../user/types.js";

export async function replyUserError(
    ctx: Context,
    logger: Logger,
    error: unknown,
    isCallbackQuery: boolean = false
): Promise<void> {
    if (error instanceof AccountAlreadyCreatedError) {
        if (isCallbackQuery) {
            await ctx.answerCallbackQuery('You alreay registered and logged in');
        }
        await ctx.reply('You alreay registered and logged in');
        return;
    }
    
    logger.error(
        `Got error with User module: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
    );
    if (isCallbackQuery) {
        await ctx.answerCallbackQuery('Somthing goes wrong( Try later');
    }
    await ctx.reply(`Somthing goes wrong( Try later`);
}