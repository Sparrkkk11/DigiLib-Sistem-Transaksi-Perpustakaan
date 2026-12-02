-- DropIndex
DROP INDEX `User_identifier_key` ON `user`;

-- AlterTable
ALTER TABLE `user` DROP COLUMN `identifier`;
