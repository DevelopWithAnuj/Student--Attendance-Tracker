CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "kinde_id" varchar NOT NULL,
  "email" varchar NOT NULL,
  "role" varchar(20) DEFAULT 'student' NOT NULL,
  "created_at" timestamp with time zone,
  "deleted_at" timestamp with time zone,
  CONSTRAINT "users_kinde_id_unique" UNIQUE("kinde_id"),
  CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" varchar(20) DEFAULT 'student' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_role_check'
      AND conrelid = 'users'::regclass
  ) THEN
    ALTER TABLE "users"
      ADD CONSTRAINT "users_role_check"
      CHECK ("role" IN ('admin', 'faculty', 'student'));
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "created_by" varchar;--> statement-breakpoint
UPDATE "students" SET "created_by" = 'system' WHERE "created_by" IS NULL;--> statement-breakpoint
ALTER TABLE "students" ALTER COLUMN "created_by" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "created_by" varchar;--> statement-breakpoint
UPDATE "courses" SET "created_by" = 'system' WHERE "created_by" IS NULL;--> statement-breakpoint
ALTER TABLE "courses" ALTER COLUMN "created_by" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "created_by" varchar;--> statement-breakpoint
UPDATE "branches" SET "created_by" = 'system' WHERE "created_by" IS NULL;--> statement-breakpoint
ALTER TABLE "branches" ALTER COLUMN "created_by" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "created_by" varchar;--> statement-breakpoint
UPDATE "years" SET "created_by" = 'system' WHERE "created_by" IS NULL;--> statement-breakpoint
ALTER TABLE "years" ALTER COLUMN "created_by" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "years" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "students"
    WHERE "deleted_at" IS NULL
    GROUP BY "phone"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add students_active_phone_unique: duplicate active student phone numbers exist';
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "students_email_unique";--> statement-breakpoint
ALTER TABLE "courses" DROP CONSTRAINT IF EXISTS "courses_name_unique";--> statement-breakpoint
ALTER TABLE "branches" DROP CONSTRAINT IF EXISTS "branches_name_unique";--> statement-breakpoint
ALTER TABLE "years" DROP CONSTRAINT IF EXISTS "years_value_unique";--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "students_active_email_unique" ON "students" ("email") WHERE "deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "students_active_phone_unique" ON "students" ("phone") WHERE "deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "courses_active_name_unique" ON "courses" ("name") WHERE "deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "branches_active_name_unique" ON "branches" ("name") WHERE "deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "years_active_value_unique" ON "years" ("value") WHERE "deleted_at" IS NULL;--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "students_course_id_courses_id_fk";--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "students_branch_id_branches_id_fk";--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "students_year_id_years_id_fk";--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_year_id_years_id_fk" FOREIGN KEY ("year_id") REFERENCES "public"."years"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "status" varchar(20) DEFAULT 'Present' NOT NULL;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'attendance'
      AND column_name = 'present'
  ) THEN
    UPDATE "attendance"
    SET "status" = CASE WHEN "present" THEN 'Present' ELSE 'Absent' END
    WHERE "status" IS NULL
       OR "status" = 'Present';

    ALTER TABLE "attendance" DROP COLUMN "present";
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "attendance" DROP COLUMN IF EXISTS "day";--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "attendance"
    WHERE "student_id" IS NULL
  ) THEN
    RAISE EXCEPTION 'Cannot set attendance.student_id NOT NULL: attendance rows without students exist';
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "attendance" ALTER COLUMN "student_id" SET NOT NULL;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "attendance"
    GROUP BY "student_id", "date"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add attendance_student_date_unique: duplicate attendance rows exist for the same student/date';
  END IF;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "attendance_student_date_unique" ON "attendance" ("student_id", "date");--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'attendance_status_check'
      AND conrelid = 'attendance'::regclass
  ) THEN
    ALTER TABLE "attendance"
      ADD CONSTRAINT "attendance_status_check"
      CHECK ("status" IN ('Present', 'Absent', 'Late', 'On Leave', 'Holiday'));
  END IF;
END $$;
