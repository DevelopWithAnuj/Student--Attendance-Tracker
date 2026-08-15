import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  timestamp,
  date,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// students table
export const students = pgTable(
  "students",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    email: varchar("email", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 15 }).notNull(),
    courseId: integer("course_id").references(() => courses.id, {
      onDelete: "set null",
    }),
    branchId: integer("branch_id").references(() => branches.id, {
      onDelete: "set null",
    }),
    yearId: integer("year_id").references(() => years.id, {
      onDelete: "set null",
    }),
    address: text("address").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }),
    createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => ({
    activeEmailUnique: uniqueIndex("students_active_email_unique")
      .on(table.email)
      .where(sql`${table.deletedAt} IS NULL`),
    activePhoneUnique: uniqueIndex("students_active_phone_unique")
      .on(table.phone)
      .where(sql`${table.deletedAt} IS NULL`),
  }),
);

// attendance table
export const attendance = pgTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, {
        onDelete: "cascade",
      }),
    date: date("date").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("Present"),
    createdAt: timestamp("created_at", { withTimezone: true }),
  },
  (table) => ({
    studentDateUnique: uniqueIndex("attendance_student_date_unique").on(
      table.studentId,
      table.date,
    ),
    statusCheck: check(
      "attendance_status_check",
      sql`${table.status} IN ('Present', 'Absent', 'Late', 'On Leave', 'Holiday')`,
    ),
  }),
);

// user table
export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    kindeId: varchar("kinde_id").unique().notNull(), // Kinde ki unique ID
    email: varchar("email").unique().notNull(),
    role: varchar("role", { length: 20 }).notNull().default("student"),
    createdAt: timestamp("created_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => ({
    roleCheck: check(
      "users_role_check",
      sql`${table.role} IN ('admin', 'faculty', 'student')`,
    ),
  }),
);

// Isi tarah courses, branches, aur years mein bhi 'createdBy' add karein.

// courses table
export const courses = pgTable(
  "courses",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => ({
    activeNameUnique: uniqueIndex("courses_active_name_unique")
      .on(table.name)
      .where(sql`${table.deletedAt} IS NULL`),
  }),
);

// branches table
export const branches = pgTable(
  "branches",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => ({
    activeNameUnique: uniqueIndex("branches_active_name_unique")
      .on(table.name)
      .where(sql`${table.deletedAt} IS NULL`),
  }),
);

// years table
export const years = pgTable(
  "years",
  {
    id: serial("id").primaryKey(),
    value: varchar("value", { length: 10 }).notNull(),
    createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => ({
    activeValueUnique: uniqueIndex("years_active_value_unique")
      .on(table.value)
      .where(sql`${table.deletedAt} IS NULL`),
  }),
);
