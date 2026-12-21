import { getPublicProductReviews } from "@/lib/catalogue";

export async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await getPublicProductReviews(productId);

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Student reviews</h2>
      {reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        reviews.map((review) => (
          <article className="review-row" key={`${review.createdAt.toISOString()}-${review.user.name}`}>
            <strong>{review.user.name} · {"★".repeat(review.rating)}</strong>
            <p>{review.body}</p>
          </article>
        ))
      )}
    </section>
  );
}
