/*
  Keep the database enum aligned with schema.prisma.
  Older migration history created HousingType with SITE; the app now supports
  DETACHED, APARTMENT, and OTHER only.
*/

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_enum e
        JOIN pg_type t ON t.oid = e.enumtypid
        WHERE t.typname = 'HousingType'
          AND e.enumlabel = 'SITE'
    ) THEN
        ALTER TABLE "AdoptionRequest"
        ALTER COLUMN "housingType" TYPE TEXT
        USING (
            CASE
                WHEN "housingType"::text = 'SITE' THEN 'OTHER'
                ELSE "housingType"::text
            END
        );

        ALTER TYPE "HousingType" RENAME TO "HousingType_with_site";

        CREATE TYPE "HousingType" AS ENUM ('DETACHED', 'APARTMENT', 'OTHER');

        ALTER TABLE "AdoptionRequest"
        ALTER COLUMN "housingType" TYPE "HousingType"
        USING (
            CASE
                WHEN "housingType" IN ('DETACHED', 'APARTMENT', 'OTHER') THEN "housingType"::"HousingType"
                ELSE NULL
            END
        );

        DROP TYPE "HousingType_with_site";
    END IF;
END $$;
