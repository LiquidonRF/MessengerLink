import { Injectable, Logger } from "@nestjs/common";
import { Handler, OperationTrigger } from "./types.js";
import { Bot, Keyboard } from "@maxhub/max-bot-api-client-ts";

const START_MESSAGE = `Welcome!`;

@Injectable()
export class StartHandler implements Handler {
    private readonly logger: Logger = new Logger(StartHandler.name);

    register(bot: Bot): void {
        bot.command('start', async (ctx) => {
            const keyboard = Keyboard.inlineKeyboard(
                [
                    [Keyboard.button.callback('Register', OperationTrigger.Register)],
                    [Keyboard.button.callback('Login', OperationTrigger.Login)],
                ],
            );
            await ctx.reply(
                START_MESSAGE,
                {
                    attachments: [keyboard],
                }
            );
        });

        this.logger.log('Max bot StartHandler registered');
    }
}