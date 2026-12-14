import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountAlreadyCreatedError, AccountInfo, AccountNotFoundError, MessengerType } from './types.js';
import { Account, MessengerUser } from '../generated/prisma/client.js';
import { randomBytes } from 'node:crypto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) {}

    async getMessengerUserById(userId: number, messengerType: MessengerType): Promise<MessengerUser | null> {
        return await this.prisma.messengerUser.findUnique({
            where: {
                userMessengerId: {
                    userId,
                    messengerType: this.messengerTypeToId(messengerType)
                }
            }
        });
    }

    async getAccountById(userId: number, messengerType: MessengerType): Promise<Account | null> {
        const messengerUser = await this.getMessengerUserById(userId, messengerType);
        return await this.prisma.account.findUnique({
            where: {
                id: messengerUser?.accountId
            }
        });
    }

    async getAccountByLoginKey(loginKey: string): Promise<Account | null> {
        return await this.prisma.account.findUnique({
            where: {
                loginKey: loginKey
            }
        });
    }

    async getAccountInfo(userId: number, messengerType: MessengerType): Promise<AccountInfo | null> {
        const messengerUser = await this.prisma.messengerUser.findUnique({
            where: {
                userMessengerId: {
                    userId,
                    messengerType: this.messengerTypeToId(messengerType),
                },
            },
            select: {
                accountId: true,
                account: {
                    select: {
                        messengerUsers: {
                            select: {
                                userId: true,
                                messengerType: true,
                            },
                        },
                    },
                },
            },
        });

        if (!messengerUser) {
            return null;
        }

        return {
            accountId: messengerUser.accountId,
            userMessengers: messengerUser.account.messengerUsers.map(({ userId, messengerType }) => ({
                userId,
                messengerType: this.messengerTypeFromId(messengerType),
            })),
        };
    }

    async register(dto: RegisterDto): Promise<Account> {
        let user = await this.getMessengerUserById(dto.userId, dto.messengerType);
        if (user) {
            throw new AccountAlreadyCreatedError();
        }
        const messengerTypeId = this.messengerTypeToId(dto.messengerType);
        const account = await this.prisma.account.create({
            data: {
                messengerUsers: {
                    connectOrCreate: {
                        create: {
                            userId: dto.userId,
                            messengerType: messengerTypeId,
                            chatId: dto.chatId,
                            username: dto.username,
                            firstName: dto.firstName,
                            lastName: dto.lastName,
                            isBot: dto.isBot
                        },
                        where: {
                            userMessengerId: {
                                userId: dto.userId,
                                messengerType: messengerTypeId,
                            }
                        }
                    }
                }
            }
        });

        return account;
    }

    async createLoginKey(accountId: number): Promise<string> {
        const loginKey = this.generateRandomLoginKey();
        try {
        await this.prisma.account.update({
            where: {
                id: accountId
            },
            data: {
                loginKey: loginKey
            }
        });
        } catch(error) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2025') {
                    throw new AccountNotFoundError('Account not found');
                }
            }
            throw error;
        }

        return loginKey;
    }

    async login(loginKey: string, dto: RegisterDto): Promise<void> {
        try {
            const messengerTypeId = this.messengerTypeToId(dto.messengerType);
            await this.prisma.account.update({
                where: {
                    loginKey,
                    messengerUsers: {
                        none: {
                            userId: dto.userId,
                            messengerType: messengerTypeId,
                        }
                    }
                },
                data: {
                    loginKey: null,
                    messengerUsers: {
                        create: {
                            userId: dto.userId,
                            messengerType: messengerTypeId,
                            chatId: dto.chatId,
                            username: dto.username,
                            firstName: dto.firstName,
                            lastName: dto.lastName,
                            isBot: dto.isBot
                        }
                    }
                }
            });
        } catch(error: unknown) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2025') {
                    throw new AccountNotFoundError('Account not found');
                }
            }
            throw error;
        }
    }

    private messengerTypeToId(type: MessengerType): number {
        switch (type) {
            case 'Telegram':
                return 0;
            case 'Max':
                return 1;
            default:
                throw new Error('Invalid message type');
        }
    }

    private messengerTypeFromId(type: number): MessengerType {
        switch (type) {
            case 0:
                return 'Telegram';
            case 1:
                return 'Max';
            default:
                throw new Error('Invalid messenger type');
        }
    }

    private generateRandomLoginKey(): string {
        return randomBytes(32).toString('hex');
    }
}
