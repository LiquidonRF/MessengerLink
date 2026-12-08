import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountAlreadyCreatedError, MessengerType } from './types.js';
import { Account, MessengerUser } from '../generated/prisma/client.js';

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
        })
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
}
