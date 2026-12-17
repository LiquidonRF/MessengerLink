import { Bot } from "grammy";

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