/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "Account" (
    "id" SERIAL NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessengerUser" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "messengerType" INTEGER NOT NULL,
    "accountId" INTEGER NOT NULL,

    CONSTRAINT "MessengerUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MessengerUser_userId_messengerType_key" ON "MessengerUser"("userId", "messengerType");

-- AddForeignKey
ALTER TABLE "MessengerUser" ADD CONSTRAINT "MessengerUser_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
