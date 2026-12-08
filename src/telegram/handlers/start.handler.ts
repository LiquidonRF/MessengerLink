import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot, InlineKeyboard } from "grammy";

const START_MESSAGE = `Welcome!`;

@Injectable()
export class StartHandler implements Handler {
    private readonly logger: Logger = new Logger(StartHandler.name);

    register(bot: Bot): void {
        bot.command('start', async (ctx) => {
            const keyboard = new InlineKeyboard()
                .text('Register', OperationTrigger.Register).row()
                .text('Login', OperationTrigger.Login);
            
            await ctx.reply(
                START_MESSAGE,
                {
                    reply_markup: keyboard,
                }
            );
        });

        this.logger.log(`Telegram StartHandler registered`);
    }
}