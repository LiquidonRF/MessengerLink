export type MessengerType = 'Telegram' | 'Max';

export interface AccountInfo {
    accountId: number;
    userMessengers: {
        userId: number;
        messengerType: MessengerType;
    }[];
}

export class AccountAlreadyCreatedError extends Error {}
export class AccountNotFoundError extends Error {}