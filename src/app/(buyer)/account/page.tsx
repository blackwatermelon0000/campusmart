import Link from "next/link";
import {
  ProductStatus,
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export default async function AccountPage() {
  const buyer = await requireRole(UserRole.BUYER);
  const wishlistWhere = {
    userId: buyer.id,
    product: {
      status: ProductStatus.PUBLISHED,
      vendor: { status: VendorStatus.APPROVED },
    },
  };
  const [orderCount, wishlistCount, recentOrders, savedProducts] =
    await Promise.all([
      prisma.order.count({ where: { buyerId: buyer.id } }),
      prisma.wishlistItem.count({ where: wishlistWhere }),
      prisma.order.findMany({
        where: { buyerId: buyer.id },
        select: {
          id: true,
          status: true,
          totalCents: true,
          createdAt: true,
          items: {
            select: { product: { select: { title: true } } },
            take: 2,
          },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.wishlistItem.findMany({
        where: wishlistWhere,
        select: {
          product: { select: { id: true, title: true, priceCents: true } },
        },
        orderBy: { product: { title: "asc" } },
        take: 3,
      }),
    ]);

  return (
    <section className="account-dashboard">
      <header className="account-welcome">
        <div>
          <p className="account-kicker">BUYER DASHBOARD</p>
          <h1>Welcome back, {buyer.name}</h1>
          <p className="page-intro">Keep track of your campus orders and saved finds.</p>
        </div>
        <Link className="button" href="/products">Explore products</Link>
      </header>

      <div className="account-stats">
        <Link className="account-stat" href="/account/orders">
          <span className="account-stat-label">MY ORDERS</span>
          <strong>{orderCount}</strong>
          <span>Reservations and purchases</span>
        </Link>
        <Link className="account-stat" href="/account/wishlist">
          <span className="account-stat-label">SAVED PRODUCTS</span>
          <strong>{wishlistCount}</strong>
          <span>Things you want to revisit</span>
        </Link>
      </div>

      <div className="account-dashboard-grid">
        <section className="content-card account-panel">
          <div className="account-panel-heading">
            <h2>Recent orders</h2>
            <Link className="text-link" href="/account/orders">View all</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="account-empty">
              <p>You have not reserved anything yet.</p>
              <Link className="text-link" href="/products">Browse the marketplace</Link>
            </div>
          ) : (
            <ul className="account-activity-list">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link href={`/account/orders/${order.id}`}>
                    <strong>
                      {order.items.map((item) => item.product.title).join(", ") ||
                        "Campus order"}
                    </strong>
                    <span>
                      {order.status.toLowerCase()} ·{" "}
                      {order.createdAt.toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="content-card account-panel">
          <div className="account-panel-heading">
            <h2>Saved for later</h2>
            <Link className="text-link" href="/account/wishlist">View wishlist</Link>
          </div>
          {savedProducts.length === 0 ? (
            <div className="account-empty">
              <p>Your wishlist is empty for now.</p>
              <Link className="text-link" href="/products">Find something you like</Link>
            </div>
          ) : (
            <ul className="account-activity-list">
              {savedProducts.map(({ product }) => (
                <li key={product.id}>
                  <Link href={`/products/${product.id}`}>
                    <strong>{product.title}</strong>
                    <span>{formatPrice(product.priceCents)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
