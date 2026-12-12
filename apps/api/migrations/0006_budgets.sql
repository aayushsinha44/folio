CREATE TABLE `budgets` (
	`target_id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`book_id` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `budgets_book_id` ON `budgets` (`book_id`);