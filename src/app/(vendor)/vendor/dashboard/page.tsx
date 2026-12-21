import Link from "next/link";
import { UserRole, VendorStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

type Props = { searchParams: Promise<{ notice?: string }> };

export default async function VendorDashboardPage({ searchParams }: Props) {
  const [{ notice }, user] = await Promise.all([
    searchParams,
    requireRole(UserRole.VENDOR),
  ]);
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, name: true, status: true },
  });
  const productCount = vendor
    ? await prisma.product.count({ where: { vendorId: vendor.id } })
    : 0;

  return (
    <section>
      <h1 className="page-title">Vendor dashboard</h1>
      <p className="page-intro">A simple overview of your campus shop.</p>
      {notice === "pending" && <p className="info-card">Your shop is waiting for admin approval.</p>}
      {notice === "shop-missing" && <p className="auth-error" role="alert">No shop is linked to this vendor account.</p>}
      <div className="info-card">
        <h2>{vendor?.name ?? "Your shop"}</h2>
        <p>
          {vendor?.status === VendorStatus.APPROVED
            ? `${productCount} product${productCount === 1 ? "" : "s"} in your shop.`
            : "Your shop needs approval before it can publish products."}
        </p>
        <Link className="button" href="/vendor/products">Manage products</Link>
      </div>
    </section>
  );
}
