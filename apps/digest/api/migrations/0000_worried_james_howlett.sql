CREATE TABLE `posts` (
	`url` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`title` text NOT NULL,
	`summary` text,
	`published_at` integer,
	`created_at` integer NOT NULL
);
