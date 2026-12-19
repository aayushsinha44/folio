DROP INDEX `posts_user_id`;--> statement-breakpoint
CREATE INDEX `posts_user_created` ON `posts` (`user_id`,`created_at`,`id`);