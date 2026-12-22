/*
  Warnings:

  - You are about to drop the column `confirmPassword` on the `users` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('Active', 'Blocked');

-- DropIndex
DROP INDEX "users_confirmPassword_key";

-- DropIndex
DROP INDEX "users_password_key";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "confirmPassword",
ALTER COLUMN "emailVerified" SET DEFAULT false,
ALTER COLUMN "needPasswordChage" SET DEFAULT true;
