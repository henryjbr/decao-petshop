CREATE TABLE `appointments` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`date` text NOT NULL,
	`pro` integer NOT NULL,
	`start` integer NOT NULL,
	`duration` integer NOT NULL,
	`price` integer NOT NULL,
	`service` integer NOT NULL,
	`size` integer NOT NULL,
	`tutor` text NOT NULL,
	`pet` text NOT NULL,
	`phone` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `appointments_slots` ON `appointments` (`date`,`pro`,`start`);--> statement-breakpoint
CREATE INDEX `appointments_mine` ON `appointments` (`owner`,`date`);