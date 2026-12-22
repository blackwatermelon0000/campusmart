import { UserRole } from "@/generated/prisma/client";
import { SignOutButton } from "@/components/sign-out-button";
import { WorkspaceNavigation } from "@/components/workspace-navigation";
import { requireRole } from "@/lib/auth";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/reports", label: "Reports" },
];

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRole(UserRole.ADMIN);

  return (
    <div className="page-shell workspace">
      <div>
        <WorkspaceNavigation items={items} />
        <SignOutButton />
      </div>
      <div>{children}</div>
    </div>
  );
}
