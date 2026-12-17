import { AddChatHandler } from "./add-chat.handler.js";
import { CancelHandler } from "./cancel.handler.js";
import { ChatsListHandler } from "./chats-list.handler.js";
import { ChatsPageHandler } from "./chats-page.handler.js";
import { CreateLoginKeyHandler } from "./create-login-key.handler.js";
import { FsmLoginStateHandler } from "./fsm-login-state.handler.js";
import { InfoHandler } from "./info.handler.js";
import { LoginHandler } from "./login.handler.js";
import { RegisterHandler } from "./register.handler.js";
import { StartHandler } from "./start.handler.js";

export const BOT_HANDLER_CLASSES = [
    CancelHandler,
    FsmLoginStateHandler,
    StartHandler,
    RegisterHandler,
    LoginHandler,
    CreateLoginKeyHandler,
    InfoHandler,
    AddChatHandler,
    ChatsListHandler,
    ChatsPageHandler,
];