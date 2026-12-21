import { EmptyState } from "@/components/marketplace";
import { VendorStatus, UserRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { approveVendorAction } from "./actions";

type Props = { searchParams: Promise<{ error?: string; approved?: string }> };

export default async function AdminVendorsPage({ searchParams }: Props) {
  await requireRole(UserRole.ADMIN);
  const { error, approved } = await searchParams;
  const [vendors, pendingCount] = await Promise.all([
    prisma.vendor.findMany({
      where: { status: VendorStatus.PENDING },
      select: {
        id: true,
        name: true,
        slug: true,
        owner: { select: { name: true, email: true } },
      },
      orderBy: { name: "asc" },
      take: 50,
    }),
    prisma.vendor.count({ where: { status: VendorStatus.PENDING } }),
  ]);
  return (
    <section>
      <h1 className="page-title">Vendor approvals</h1>
      <p className="page-intro">{pendingCount} shop(s) waiting for approval.</p>
      {approved && <p role="status">Vendor approved.</p>}
      {error === "invalid" && <p className="auth-error" role="alert">That vendor application was invalid.</p>}
      {error === "conflict" && <p className="auth-error" role="alert">That vendor was already reviewed or could not be found.</p>}
      {vendors.length === 0 ? (
        <div className="orders-empty">
          <EmptyState title="No vendor applications" message="Pending vendor applications will appear here." />
        </div>
      ) : (
        <div className="order-list">
          {vendors.map((vendor) => (
            <article className="content-card" key={vendor.id}>
              <h2>{vendor.name}</h2>
              <p>Owner: {vendor.owner.name} · {vendor.owner.email}</p>
              <p>Shop address: /vendors/{vendor.slug}</p>
              <form action={approveVendorAction}>
                <input type="hidden" name="vendorId" value={vendor.id} />
                <button className="button" type="submit">Approve shop</button>
              </form>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
