export type MessengerType = 'Telegram' | 'Max';

export class AccountAlreadyCreatedError extends Error {}
export class AccountNotFoundError extends Error {}