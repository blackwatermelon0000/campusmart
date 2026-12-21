import { notFound } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const [{ orderId }, buyer] = await Promise.all([
    params,
    requireRole(UserRole.BUYER),
  ]);
  const order = await prisma.order.findFirst({
    where: { id: orderId, buyerId: buyer.id },
    select: {
      id: true,
      status: true,
      totalCents: true,
      createdAt: true,
      items: {
        select: {
          quantity: true,
          unitPriceCents: true,
          product: { select: { title: true } },
        },
      },
    },
  });
  if (!order) notFound();

  return (
    <section>
      <h1 className="page-title">Order details</h1>
      <p className="page-intro">
        Order {order.id} · {order.status.toLowerCase()} · {order.createdAt.toLocaleDateString()}
      </p>
      <div className="order-list">
        {order.items.map((item) => (
          <article className="content-card" key={item.product.title}>
            <h2>{item.product.title}</h2>
            <p>Quantity: {item.quantity}</p>
            <p>{formatPrice(item.unitPriceCents)} each</p>
          </article>
        ))}
        <strong>Total: {formatPrice(order.totalCents)}</strong>
      </div>
    </section>
  );
}
