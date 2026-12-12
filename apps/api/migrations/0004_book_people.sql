CREATE TABLE `book_people` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` text NOT NULL,
	`name` text NOT NULL,
	`user_id` text,
	`invite_token` text,
	`role` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `book_people_inviteToken_unique` ON `book_people` (`invite_token`);--> statement-breakpoint
CREATE UNIQUE INDEX `book_people_book_user` ON `book_people` (`book_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `book_people_user_id` ON `book_people` (`user_id`);--> statement-breakpoint
ALTER TABLE `users` ADD `currency` text;--> statement-breakpoint
INSERT INTO `book_people` (`id`, `book_id`, `name`, `user_id`, `role`, `created_at`, `updated_at`)
SELECT lower(hex(randomblob(16))), m.`book_id`, u.`name`, m.`user_id`, CASE m.`role` WHEN 'owner' THEN 'admin' ELSE m.`role` END, m.`created_at`, m.`updated_at`
FROM `book_members` m JOIN `users` u ON u.`id` = m.`user_id`;--> statement-breakpoint
INSERT INTO `book_people` (`id`, `book_id`, `name`, `invite_token`, `role`, `created_at`, `updated_at`)
SELECT `id`, `book_id`, `name`, `token`, 'member', `created_at`, `updated_at` FROM `book_invites`;--> statement-breakpoint
UPDATE `expenses` SET `paid_by` = (
	SELECT p.`id` FROM `book_people` p WHERE p.`book_id` = `expenses`.`book_id` AND p.`user_id` = `expenses`.`paid_by`
) WHERE EXISTS (
	SELECT 1 FROM `book_people` p WHERE p.`book_id` = `expenses`.`book_id` AND p.`user_id` = `expenses`.`paid_by`
);
