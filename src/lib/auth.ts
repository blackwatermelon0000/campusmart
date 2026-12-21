import { redirect } from "next/navigation";
import type { UserRole } from "@/generated/prisma/client";
import { defaultPathForRole, safeInternalPath } from "@/lib/auth-redirect";
import { getCurrentUser } from "@/lib/session";

export async function requireRole(role: UserRole, returnTo?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const safeReturnTo = safeInternalPath(returnTo);
    redirect(safeReturnTo ? `/login?next=${encodeURIComponent(safeReturnTo)}` : "/login");
  }
  if (user.role !== role) redirect(defaultPathForRole(user.role));
  return user;
}
