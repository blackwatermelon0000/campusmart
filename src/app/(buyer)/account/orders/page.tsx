import Link from "next/link";
import { UserRole } from "@/generated/prisma/client";
import { EmptyState } from "@/components/marketplace";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/products";
import { requireRole } from "@/lib/auth";

export default async function OrdersPage() {
  const buyer = await requireRole(UserRole.BUYER);
  const orders = await prisma.order.findMany({
    where: { buyerId: buyer.id },
    select: {
      id: true,
      status: true,
      totalCents: true,
      createdAt: true,
      items: {
        select: {
          quantity: true,
          product: { select: { title: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section>
      <h1 className="page-title">My orders</h1>
      <p className="page-intro">Track your campus reservations and past orders.</p>
      {orders.length === 0 ? (
        <div className="orders-empty">
          <EmptyState title="No orders yet" message="When you reserve a product, it will show up here." />
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article className="content-card" key={order.id}>
              <h2>{order.items.map((item) => item.product.title).join(", ")}</h2>
              <p>
                {order.status.toLowerCase()} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
              </p>
              <p>{formatPrice(order.totalCents)}</p>
              <Link className="text-link" href={`/account/orders/${order.id}`}>
                View order
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
