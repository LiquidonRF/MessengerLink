import { MessengerType } from "../../user/types.js";

export interface CreateLinkDto {
    userId: number;
    messengerType: MessengerType;
    sourceChatId: number;
    destinationChatId: number;
}