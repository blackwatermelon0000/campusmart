import { UserRole } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { WorkspaceNavigation } from "@/components/workspace-navigation";
import { SignOutButton } from "@/components/sign-out-button";

const items = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "My orders" },
  { href: "/account/wishlist", label: "Wishlist" },
];

export default async function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRole(UserRole.BUYER);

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
