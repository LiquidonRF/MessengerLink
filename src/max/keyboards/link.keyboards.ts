import { PaginationResult } from "../../common/pagination/pagination.js";
import { Keyboard } from '@maxhub/max-bot-api-client-ts';
import { Chat } from "../../generated/prisma/client.js";

type InlineKeyboard = ReturnType<typeof Keyboard.inlineKeyboard>
type InlineButton = ReturnType<typeof Keyboard.button.callback>

export function chatKeyboard(result: PaginationResult<Chat>): InlineKeyboard | undefined {
    if (result.items.length === 0) {
        return undefined;
    }

    const rows: InlineButton[][] = [];
    rows.push(chatNavRow(result.page, result.pageCount));

    return Keyboard.inlineKeyboard(rows);
}

function chatNavRow(page: number, pageCount: number): InlineButton[] {
    const row: InlineButton[] = [];

    if (page > 1) {
        row.push(Keyboard.button.callback('⬅️', `chats:page:${page - 1}`));
    }

    row.push(Keyboard.button.callback(`🔄 ${page}/${pageCount}`, `chats:page:${page}`));

    if (page < pageCount) {
        row.push(Keyboard.button.callback('➡️', `chats:page:${page + 1}`));
    }

    return row;
}