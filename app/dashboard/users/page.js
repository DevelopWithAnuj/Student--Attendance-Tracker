import { redirect } from "next/navigation";
import { ensureCurrentUser, hasRole } from "@/lib/auth";
import UserManagementClient from "./_components/UserManagementClient";

export default async function UsersPage() {
  const { appUser } = await ensureCurrentUser();

  if (!appUser || !hasRole(appUser, ["admin"])) {
    redirect("/dashboard");
  }

  return <UserManagementClient currentUserId={appUser.id} />;
}
