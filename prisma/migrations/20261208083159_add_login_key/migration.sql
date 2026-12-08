/*
  Warnings:

  - A unique constraint covering the columns `[loginKey]` on the table `Account` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Account" ADD COLUMN     "loginKey" VARCHAR(64);

-- CreateIndex
CREATE UNIQUE INDEX "Account_loginKey_key" ON "Account"("loginKey");
