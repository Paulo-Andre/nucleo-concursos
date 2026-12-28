ALTER TABLE `courseEnrollments` MODIFY COLUMN `expiresAt` datetime(0) NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `priceCents` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `promotionalPriceCents` int;--> statement-breakpoint
ALTER TABLE `courses` ADD `accessDurationDays` int;--> statement-breakpoint
ALTER TABLE `courses` ADD `isStorePublished` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `salesEnabled` boolean DEFAULT false NOT NULL;