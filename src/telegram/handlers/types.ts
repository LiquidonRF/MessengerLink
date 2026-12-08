import { Bot } from "grammy";

export interface Handler {
    register(bot: Bot): void;
}

export const BOT_HANDLERS = 'BOT_HANDLERS';

export enum OperationTrigger {
    Register = 'op:register',
    Login = 'login'
}