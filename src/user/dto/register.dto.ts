import { MessengerType } from "../types.js";

export interface RegisterDto {
    userId: number;
    chatId: number;
    username?: string;
    firstName: string;
    lastName?: string;
    isBot: boolean;
    messengerType: MessengerType
}