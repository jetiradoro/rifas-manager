-- AlterTable
ALTER TABLE `rifas` ADD COLUMN `slug` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `rifas_slug_key` ON `rifas`(`slug`);
