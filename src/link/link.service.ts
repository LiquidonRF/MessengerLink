import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { MessengerType } from '../user/types.js';
import { messengerTypeToId } from '../user/helpers.js';
import { Chat } from '../generated/prisma/client.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { ChatAlreadyCreatedError } from './types.js';

@Injectable()
export class LinkService {
    constructor(private readonly prisma: PrismaService) {}

    async getChats(userId: number, messengerType: MessengerType): Promise<Chat[]> {
        return await this.prisma.chat.findMany({
            where: {
                account: {
                    messengerUsers: {
                        every: {
                            userId,
                            messengerType: messengerTypeToId(messengerType),
                        }
                    }
                }
            }
        })
    }

    async createChat(
        userId: number,
        messengerType: MessengerType,
        chatId: number,
        isPrivate: boolean
    ) {
        try {
            await this.prisma.messengerUser.update({
                where: {
                    userMessengerId: {
                        userId: userId,
                        messengerType: messengerTypeToId(messengerType),
                    }
                },
                data: {
                    account: {
                        update: {
                            chats: {
                                create: {
                                    chatId,
                                    messengerType: messengerTypeToId(messengerType),
                                    isPrivate,
                                }
                            }
                        }
                    }
                }
            })
        } catch(error) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2002') {
                    throw new ChatAlreadyCreatedError()
                }
            }
            throw error;
        }
    }
}
