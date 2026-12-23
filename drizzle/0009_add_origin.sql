ALTER TABLE `recipe` ADD `link` text;--> statement-breakpoint
ALTER TABLE `recipe` ADD `author` text DEFAULT 'Letizia' NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `given_name` text;