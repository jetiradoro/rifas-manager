-- AlterTable
ALTER TABLE `users` ADD COLUMN `inviteExpiresAt` DATETIME(3) NULL,
    ADD COLUMN `inviteTokenHash` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `users_inviteTokenHash_key` ON `users`(`inviteTokenHash`);
