import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  timestamp,
  date,
} from "drizzle-orm/pg-core";

// students table
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  phone: varchar("phone", { length: 15 }).notNull(),
  courseId: integer("course_id").references(() => courses.id),
  branchId: integer("branch_id").references(() => branches.id),
  yearId: integer("year_id").references(() => years.id),
  address: text("address").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
});

// attendance table
export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => students.id, {
    onDelete: "cascade",
  }),
  day: integer("day").notNull(),
  date: date("date").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("Present"),
  createdAt: timestamp("created_at", { withTimezone: true }),
});

// user table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  kindeId: varchar("kinde_id").unique().notNull(), // Kinde ki unique ID
  email: varchar("email").unique().notNull(),
});

// Isi tarah courses, branches, aur years mein bhi 'createdBy' add karein.

// courses table
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
});

// branches table
export const branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
});

// years table
export const years = pgTable("years", {
  id: serial("id").primaryKey(),
  value: varchar("value", { length: 10 }).notNull().unique(),
  createdBy: varchar("created_by").notNull(), // Kinde User ID link yahan hoga
});
