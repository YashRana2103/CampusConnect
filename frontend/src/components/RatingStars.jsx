export default function RatingStars({ rating, count }) {
  const full = Math.round(rating);
  return <span className="rating" aria-label={`${rating} out of 5 stars`}>{'★'.repeat(full)}{'☆'.repeat(5 - full)}{count !== undefined && <span className="rating-count"> · {count}</span>}</span>;
}
