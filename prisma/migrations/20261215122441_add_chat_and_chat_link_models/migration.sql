-- DropIndex
DROP INDEX "MessengerUser_userId_key";

-- CreateTable
CREATE TABLE "Chat" (
    "id" SERIAL NOT NULL,
    "chatId" INTEGER NOT NULL,
    "messengerType" INTEGER NOT NULL,
    "isPrivate" BOOLEAN NOT NULL,
    "accountId" INTEGER NOT NULL,

    CONSTRAINT "Chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatLink" (
    "id" SERIAL NOT NULL,
    "accountId" INTEGER NOT NULL,
    "sourceChatId" INTEGER NOT NULL,
    "destinationChatId" INTEGER NOT NULL,

    CONSTRAINT "ChatLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Chat_chatId_messengerType_accountId_key" ON "Chat"("chatId", "messengerType", "accountId");

-- CreateIndex
CREATE UNIQUE INDEX "ChatLink_accountId_sourceChatId_destinationChatId_key" ON "ChatLink"("accountId", "sourceChatId", "destinationChatId");

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatLink" ADD CONSTRAINT "ChatLink_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatLink" ADD CONSTRAINT "ChatLink_sourceChatId_fkey" FOREIGN KEY ("sourceChatId") REFERENCES "Chat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatLink" ADD CONSTRAINT "ChatLink_destinationChatId_fkey" FOREIGN KEY ("destinationChatId") REFERENCES "Chat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
