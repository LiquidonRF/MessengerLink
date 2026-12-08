import { CreateLoginKeyHandler } from "./create-login-key.handler.js";
import { RegisterHandler } from "./register.handler.js";
import { StartHandler } from "./start.handler.js";

export const BOT_HANDLER_CLASSES = [
    StartHandler,
    RegisterHandler,
    CreateLoginKeyHandler,
];