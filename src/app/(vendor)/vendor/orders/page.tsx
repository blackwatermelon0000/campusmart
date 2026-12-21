import { EmptyState } from "@/components/marketplace";
import { OrderStatus, UserRole, VendorStatus } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { updateVendorOrderStatusAction } from "./actions";

type Props = { searchParams: Promise<{ error?: string; updated?: string }> };

export default async function VendorOrdersPage({ searchParams }: Props) {
  const [{ error, updated }, user] = await Promise.all([
    searchParams,
    requireRole(UserRole.VENDOR),
  ]);
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });
  const orders =
    vendor?.status === VendorStatus.APPROVED
      ? await prisma.order.findMany({
          where: { items: { some: { product: { vendorId: vendor.id } } } },
          select: {
            id: true,
            status: true,
            createdAt: true,
            buyer: { select: { name: true } },
            items: {
              where: { product: { vendorId: vendor.id } },
              select: {
                quantity: true,
                unitPriceCents: true,
                product: { select: { title: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        })
      : [];

  return (
    <section>
      <h1 className="page-title">Incoming orders</h1>
      <p className="page-intro">Review reservations made by buyers.</p>
      {vendor?.status === VendorStatus.PENDING && (
        <p className="info-card">Incoming orders appear after your vendor account is approved.</p>
      )}
      {error === "invalid" && <p className="auth-error" role="alert">That order update was invalid.</p>}
      {error === "conflict" && <p className="auth-error" role="alert">The order changed or is not part of your shop.</p>}
      {updated && <p role="status">Order status updated.</p>}
      {orders.length === 0 ? (
        <div className="orders-empty">
          <EmptyState title="No incoming orders" message="New reservations for your products will appear here." />
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => {
            const itemTotal = order.items.reduce(
              (total, item) => total + item.quantity * item.unitPriceCents,
              0,
            );
            return (
              <article className="content-card" key={order.id}>
                <h2>{order.items.map((item) => item.product.title).join(", ")}</h2>
                <p>Buyer: {order.buyer.name}</p>
                <p>
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) ·{" "}
                  {formatPrice(itemTotal)} · {order.status.toLowerCase()}
                </p>
                {order.status === OrderStatus.RESERVED && (
                  <form action={updateVendorOrderStatusAction}>
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value="confirmed" />
                    <button className="button" type="submit">Confirm reservation</button>
                  </form>
                )}
                {order.status === OrderStatus.CONFIRMED && (
                  <form action={updateVendorOrderStatusAction}>
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value="completed" />
                    <button className="button" type="submit">Mark completed</button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
