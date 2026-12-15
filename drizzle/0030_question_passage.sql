-- Algumas instalações já receberam o texto-base antes da migração versionada.
SET @nucleo_passage_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'questions' AND column_name = 'passage'),
  'SELECT 1',
  'ALTER TABLE `questions` ADD COLUMN `passage` text'
);
--> statement-breakpoint
PREPARE nucleo_passage FROM @nucleo_passage_sql;
--> statement-breakpoint
EXECUTE nucleo_passage;
--> statement-breakpoint
DEALLOCATE PREPARE nucleo_passage;

