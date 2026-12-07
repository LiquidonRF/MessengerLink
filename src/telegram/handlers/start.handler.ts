import { Injectable, Logger } from "@nestjs/common";
import { Handler } from "./types.js";
import { Bot } from "grammy";

const START_MESSAGE = `Welcome!`;

@Injectable()
export class StartHandler implements Handler {
    private readonly logger: Logger = new Logger(StartHandler.name);

    register(bot: Bot): void {
        bot.command('start', async (ctx) => {
            await ctx.reply(START_MESSAGE);
        });

        this.logger.log(`Telegram StartHandler registered`);
    }
}