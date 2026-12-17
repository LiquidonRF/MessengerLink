import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountNotFoundError, MessengerType } from '../user/types.js';
import { messengerTypeToId } from '../user/helpers.js';
import { Chat, ChatLink } from '../generated/prisma/client.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { ChatAlreadyCreatedError, ChatNotFoundError, LinkAlreadyCreatedError } from './types.js';
import { CreateLinkDto } from './dto/create.link.dto.js';
import { calcPagination, PaginationResult } from '../common/pagination/pagination.js';
import { CHATS_PAGE_SIZE } from './link.constants.js';

@Injectable()
export class LinkService {
    constructor(private readonly prisma: PrismaService) {}

    async getChatsList(userId: number, messengerType: MessengerType, requestedPage: number = 1): Promise<PaginationResult<Chat>> {
        const total = await this.getChatsCount(userId, messengerType);
        const pagination = calcPagination(total, requestedPage, CHATS_PAGE_SIZE);
        try {
            const items = await this.prisma.chat.findMany({
                where: {
                    account: {
                        messengerUsers: {
                            some: {
                                userId,
                                messengerType: messengerTypeToId(messengerType),
                            }
                        }
                    }
                },
                skip: pagination.skip,
                take: pagination.take,
            });

            return {
                items,
                page: requestedPage,
                pageCount: pagination.pageCount,
                total,
            }
        } catch(error) {
            if (error instanceof PrismaClientKnownRequestError) {
                if (error.code === 'P2025') {
                    throw new AccountNotFoundError();
                }
            }
            throw error;
        }
    }

    async getChats(userId: number, messengerType: MessengerType): Promise<Chat[]> {
        return await this.prisma.chat.findMany({
            where: {
                account: {
                    messengerUsers: {
                        some: {
                            userId,
                            messengerType: messengerTypeToId(messengerType),
                        }
                    }
                }
            }
        })
    }

    async getChatsCount(userId: number, messengerType: MessengerType): Promise<number> {
        return this.prisma.chat.count({
            where: {
                account: {
                    messengerUsers: {
                        some: {
                            userId,
                            messengerType: messengerTypeToId(messengerType),
                        }
                    }
                }
            }
        });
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

    async getLinks(userId: number, messengerType: MessengerType): Promise<ChatLink[]> {
        return await this.prisma.chatLink.findMany({
            where: {
                account: {
                    messengerUsers: {
                        some: {
                            userId,
                            messengerType: messengerTypeToId(messengerType),
                        }
                    }
                }
            }
        })
    }

    async createLink(dto: CreateLinkDto) {
        try {
            await this.prisma.messengerUser.update({
                where: {
                    userMessengerId: {
                        userId: dto.userId,
                        messengerType: messengerTypeToId(dto.messengerType),
                    }
                },
                data: {
                    account: {
                        update: {
                            links: {
                                create: {
                                    sourceChatId: dto.sourceChatId,
                                    destinationChatId: dto.destinationChatId,
                                }
                            }
                        }
                    }
                }
            })
        } catch(error) {
            if (error instanceof PrismaClientKnownRequestError) {
                switch (error.code) {
                    case 'P2025':
                        throw new AccountNotFoundError();
                    case 'P2002':
                        throw new LinkAlreadyCreatedError();
                    case 'P2003':
                        throw new ChatNotFoundError();
                }
            }
            throw error;
        }
    }
}
