CREATE TABLE `app_config` (
	`id` integer PRIMARY KEY NOT NULL,
	`max_invitations` integer DEFAULT 20 NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
