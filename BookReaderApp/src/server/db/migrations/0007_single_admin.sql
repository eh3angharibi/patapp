-- Only 09191695744 (src/lib/admin-access.ts) may be admin. Everyone else becomes a regular user;
-- the admin number keeps or gets the role once it has been verified by SMS.
UPDATE "users" SET "role" = 'user'
WHERE "role" = 'admin'
  AND ("phone_number" IS DISTINCT FROM '09191695744' OR "phone_number_verified" IS NOT TRUE);
--> statement-breakpoint
UPDATE "users" SET "role" = 'admin', "banned" = false, "ban_reason" = NULL, "ban_expires" = NULL
WHERE "phone_number" = '09191695744' AND "phone_number_verified" = true;
