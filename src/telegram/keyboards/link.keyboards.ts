import { PaginationResult } from "../../common/pagination/pagination.js";
import { InlineKeyboard } from "grammy";
import { Chat } from "../../generated/prisma/client.js";
import { InlineKeyboardButton } from "grammy/types";

export function chatKeyboard(result: PaginationResult<Chat>): InlineKeyboard | undefined {
    if (result.items.length === 0) {
        return undefined;
    }

    const rows: InlineKeyboardButton[][] = [];
    rows.push(chatNavRow(result.page, result.pageCount));

    return InlineKeyboard.from(rows);
}

function chatNavRow(page: number, pageCount: number): InlineKeyboardButton[] {
    const row: InlineKeyboardButton[] = [];

    if (page > 1) {
        row.push(InlineKeyboard.text('⬅️', `chats:page:${page - 1}`));
    }

    row.push(InlineKeyboard.text(`🔄 ${page}/${pageCount}`, `chats:page:${page}`));

    if (page < pageCount) {
        row.push(InlineKeyboard.text('➡️', `chats:page:${page + 1}`));
    }

    return row;
}