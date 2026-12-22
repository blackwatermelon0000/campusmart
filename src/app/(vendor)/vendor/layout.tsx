import { UserRole } from "@/generated/prisma/client";
import { SignOutButton } from "@/components/sign-out-button";
import { WorkspaceNavigation } from "@/components/workspace-navigation";
import { requireRole } from "@/lib/auth";

const items = [
  { href: "/vendor/dashboard", label: "Dashboard" },
  { href: "/vendor/products", label: "My products" },
  { href: "/vendor/orders", label: "Incoming orders" },
];

export default async function VendorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRole(UserRole.VENDOR);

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
