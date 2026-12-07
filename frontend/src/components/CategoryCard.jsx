import { Link } from "react-router-dom";
import { optimizeImage } from "../utils/image";

const images = import.meta.env.BASE_URL + "images/";
const categoryPhotos = new Map([
  ["books", "category-books.webp"],
  ["fashion", "category-fashion.webp"],
  ["furniture", "category-furniture.webp"],
  ["mobile", "category-mobile.webp"],
  ["electronics", "category-electronics.webp"],
]);

export default function CategoryCard({ category }) {
  const fallback = images + (categoryPhotos.get(category.slug) ?? "storefront-mobile.webp");
  const source = optimizeImage(category.image?.url, 720) || fallback;

  function handleImageError(event) {
    const img = event.currentTarget;
    if (img.getAttribute("src") !== fallback) img.src = fallback;
  }

  return (
    <Link to={`/category/${category.slug}`} className="category-card surface">
      <div className="category-media">
        <img src={source} width={680} height={440} alt="" loading="lazy" onError={handleImageError} />
      </div>
      <div className="category-name">
        <span>{category.name}</span>
        <span className="category-arrow" aria-hidden="true">→</span>
      </div>
    </Link>
  );
}
