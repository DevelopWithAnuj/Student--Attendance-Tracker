import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/utils/db";
import { users } from "@/utils/schema";

export const ROLES = ["admin", "faculty", "student"];

const getBootstrapAdminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

const getKindeId = (user) => user?.id || user?.sub || user?.email;

export const isBootstrapAdmin = (email) =>
  Boolean(email && getBootstrapAdminEmails().includes(email.toLowerCase()));

export const hasRole = (appUser, allowedRoles) =>
  Boolean(appUser && allowedRoles.includes(appUser.role));

export async function ensureCurrentUser() {
  const { getUser } = getKindeServerSession();
  const authUser = await getUser();

  if (!authUser?.email) {
    return { authUser: null, appUser: null };
  }

  const kindeId = getKindeId(authUser);
  const email = authUser.email.toLowerCase();
  const bootstrappedRole = isBootstrapAdmin(email) ? "admin" : "student";

  const [existingUser] = await db
    .select()
    .from(users)
    .where(or(eq(users.kindeId, kindeId), eq(users.email, email)));

  if (existingUser) {
    if (existingUser.deletedAt) {
      return { authUser, appUser: null };
    }

    const updateValues = {};
    if (existingUser.kindeId !== kindeId) updateValues.kindeId = kindeId;
    if (existingUser.email !== email) updateValues.email = email;
    if (bootstrappedRole === "admin" && existingUser.role !== "admin") {
      updateValues.role = "admin";
    }

    if (Object.keys(updateValues).length === 0) {
      return { authUser, appUser: existingUser };
    }

    const [updatedUser] = await db
      .update(users)
      .set(updateValues)
      .where(and(eq(users.id, existingUser.id), isNull(users.deletedAt)))
      .returning();

    return { authUser, appUser: updatedUser };
  }

  const [createdUser] = await db
    .insert(users)
    .values({
      kindeId,
      email,
      role: bootstrappedRole,
      createdAt: new Date(),
    })
    .returning();

  return { authUser, appUser: createdUser };
}
