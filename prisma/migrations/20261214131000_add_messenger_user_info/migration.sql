/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `MessengerUser` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `chatId` to the `MessengerUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `MessengerUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isBot` to the `MessengerUser` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "MessengerUser" ADD COLUMN     "chatId" INTEGER NOT NULL,
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "isBot" BOOLEAN NOT NULL,
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "MessengerUser_userId_key" ON "MessengerUser"("userId");
