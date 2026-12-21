import { UserRole } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  await requireRole(UserRole.ADMIN);
  const [userCount, vendorCount, productCount, orderCount] = await Promise.all([
    prisma.user.count(),
    prisma.vendor.count(),
    prisma.product.count(),
    prisma.order.count(),
  ]);

  return (
    <section>
      <h1 className="page-title">Admin overview</h1>
      <p className="page-intro">Moderation and platform information.</p>
      <div className="content-card">
        <h2>Marketplace totals</h2>
        <p>{userCount} users · {vendorCount} vendors</p>
        <p>{productCount} products · {orderCount} orders</p>
      </div>
    </section>
  );
}
