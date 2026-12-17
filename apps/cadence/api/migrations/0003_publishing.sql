ALTER TABLE `channels` ADD `status` text DEFAULT 'linked' NOT NULL;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `started_at` integer;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `attempts` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `container_id` text;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `external_id` text;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `url` text;--> statement-breakpoint
ALTER TABLE `post_targets` ADD `error` text;--> statement-breakpoint
CREATE INDEX `post_targets_status` ON `post_targets` (`status`);--> statement-breakpoint
ALTER TABLE `posts` ADD `publish_at` integer;