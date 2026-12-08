import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountAlreadyCreatedError, MessengerType } from './types.js';
import { Account, MessengerUser } from '../generated/prisma/client.js';
import { randomBytes } from 'node:crypto';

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

    async register(userId: number, messengerType: MessengerType): Promise<Account> {
        let user = await this.getMessengerUserById(userId, messengerType);
        if (user) {
            throw new AccountAlreadyCreatedError();
        }
        const messengerTypeId = this.messengerTypeToId(messengerType);
        const account = await this.prisma.account.create({
            data: {
                messengerUsers: {
                    connectOrCreate: {
                        create: {
                            userId,
                            messengerType: messengerTypeId,
                        },
                        where: {
                            userMessengerId: {
                                userId,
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
        await this.prisma.account.update({
            where: {
                id: accountId
            },
            data: {
                loginKey: loginKey
            }
        });

        return loginKey;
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

    private generateRandomLoginKey(): string {
        return randomBytes(32).toString('hex');
    }
}
