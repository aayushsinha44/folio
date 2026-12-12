CREATE TABLE `sent_alerts` (
	`target_id` text NOT NULL,
	`period_start` text NOT NULL,
	`amount` integer NOT NULL,
	`level` integer NOT NULL,
	PRIMARY KEY(`target_id`, `period_start`, `amount`, `level`)
);
--> statement-breakpoint
ALTER TABLE `book_people` ADD `budget_alerts` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `budgets` ADD `alert_at` text DEFAULT '[80,100]' NOT NULL;