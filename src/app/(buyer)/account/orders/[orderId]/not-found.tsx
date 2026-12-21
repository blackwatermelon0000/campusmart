import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="content-card">
      <h1>Order not found</h1>
      <p>This order does not exist or you do not have permission to view it.</p>
      <Link className="text-link" href="/account/orders">Back to my orders</Link>
    </div>
  );
}
