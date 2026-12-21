"use client";

import { useEffect, useState } from "react";

export function StockBadge({
  productId,
  initialStock,
}: {
  productId: string;
  initialStock: number;
}) {
  const [stock, setStock] = useState(initialStock);

  useEffect(() => {
    const updateStock = async () => {
      const response = await fetch(`/api/products/${productId}/stock`, {
        cache: "no-store",
      });

      if (!response.ok) {
        console.error("Could not refresh product stock.");
        return;
      }

      const result: { stock: number } = await response.json();
      setStock(result.stock);
    };

    const timer = window.setInterval(updateStock, 10_000);
    return () => window.clearInterval(timer);
  }, [productId]);

  return (
    <span className="stock-status" aria-live="polite">
      <span className={`stock-dot${stock < 4 ? " low" : ""}`} />
      {stock > 0 ? `${stock} available` : "Currently out of stock"}
    </span>
  );
}
