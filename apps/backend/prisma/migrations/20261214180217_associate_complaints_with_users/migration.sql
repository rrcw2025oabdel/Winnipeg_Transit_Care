
-- Preserve existing complaints by creating reserved
-- legacy users for missing user references.
INSERT INTO "User" (
    "id",
    "clerkId",
    "createdAt",
    "updatedAt"
)
SELECT DISTINCT
    c."userId",
    'legacy_user_' || c."userId"::text,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Complaint" c
WHERE NOT EXISTS (
    SELECT 1
    FROM "User" u
    WHERE u."id" = c."userId"
);

-- Synchronize the User ID sequence.
SELECT setval(
    pg_get_serial_sequence('"User"', 'id'),
    COALESCE((SELECT MAX("id") FROM "User"), 1),
    EXISTS (SELECT 1 FROM "User")
);

-- CreateIndex
CREATE INDEX "Complaint_userId_idx"
ON "Complaint"("userId");

-- AddForeignKey
ALTER TABLE "Complaint"
ADD CONSTRAINT "Complaint_userId_fkey"
FOREIGN KEY ("userId")
REFERENCES "User"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;
