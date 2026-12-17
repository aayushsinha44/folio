CREATE TABLE `channels` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`platform` text NOT NULL,
	`external_id` text NOT NULL,
	`name` text NOT NULL,
	`handle` text,
	`avatar_url` text,
	`access_token` text NOT NULL,
	`refresh_token` text,
	`token_expires_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `channels_user_id` ON `channels` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `channels_user_account` ON `channels` (`user_id`,`platform`,`external_id`);--> statement-breakpoint
-- A target is now a channel, not a platform, so the drafts' old targets cannot be kept.
-- SQLite cannot add a required column to a table, so the table is made again.
DROP TABLE `post_targets`;--> statement-breakpoint
CREATE TABLE `post_targets` (
	`id` text PRIMARY KEY NOT NULL,
	`post_id` text NOT NULL,
	`channel_id` text NOT NULL,
	`platform` text NOT NULL,
	`settings` text NOT NULL,
	`status` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `post_targets_post_channel` ON `post_targets` (`post_id`,`channel_id`);--> statement-breakpoint
CREATE INDEX `post_targets_channel_id` ON `post_targets` (`channel_id`);