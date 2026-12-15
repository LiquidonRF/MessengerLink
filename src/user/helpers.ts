import { MessengerType } from "./types.js";

export function messengerTypeToId(type: MessengerType): number {
    switch (type) {
            case 'Telegram':
                return 0;
            case 'Max':
                return 1;
            default:
                throw new Error('Invalid message type');
        }
}

export function messengerTypeFromId(type: number): MessengerType {
        switch (type) {
            case 0:
                return 'Telegram';
            case 1:
                return 'Max';
            default:
                throw new Error('Invalid messenger type');
        }
    }