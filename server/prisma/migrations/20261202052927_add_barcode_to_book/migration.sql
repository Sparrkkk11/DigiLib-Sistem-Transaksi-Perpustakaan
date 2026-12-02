/*
  Warnings:

  - A unique constraint covering the columns `[barCode]` on the table `Book` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `book` ADD COLUMN `barCode` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Book_barCode_key` ON `Book`(`barCode`);
