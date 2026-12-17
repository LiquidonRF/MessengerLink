import { PaginationResult } from "../common/pagination/pagination.js";
import { Chat } from "../generated/prisma/client.js";
import { messengerTypeFromId } from "../user/helpers.js";
import { CHATS_PAGE_SIZE } from "./link.constants.js";

export function renderChatsMessage(result: PaginationResult<Chat>): string {
    if (result.items.length === 0) {
        return 'No chats yet\n\n Add the first: /addchat in the chat with the bot or group with this bot';
    }

    const offset = (result.page - 1) * CHATS_PAGE_SIZE;

    const lines = result.items.map((chat, index) => {
        const messenger = messengerTypeFromId(chat.messengerType);
        const name = chat.chatId;
        return `${offset + index + 1}. ${messenger} ${name}`;
    });

    const footer = result.pageCount > 1
        ? `\n\n 📄 Page ${result.page} from ${result.pageCount} · total ${result.total}`
        : '';

    return `📋 Your chats:\n\n${lines.join('\n')}${footer}`;
}