CREATE TABLE `date_type_translations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date_type_id` integer NOT NULL,
	`locale` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`date_type_id`) REFERENCES `date_types`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `date_type_translations_unique` ON `date_type_translations` (`date_type_id`,`locale`);