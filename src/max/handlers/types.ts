import { Bot } from "@maxhub/max-bot-api-client-ts";

export interface Handler {
    register(bot: Bot): void;
}

export const BOT_HANDLERS = 'BOT_HANDLERS';

export enum OperationTrigger {
    Register = 'register',
    Login = 'login',
    CreateLoginKey = 'createloginkey',
    Cancel = 'cancel',
    Info = 'info',
    AddChat = 'addchat',
    ChatsList = 'chatslist',
}

export interface UserCtx {
    user_id: number
    name: string
    first_name: string
    last_name?: string
    username: string | null
    is_bot: boolean
}