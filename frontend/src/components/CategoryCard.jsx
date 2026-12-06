import { Link } from "react-router-dom";
import { optimizeImage } from "../utils/image";

export default function CategoryCard({ category }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-card surface">
      {category.image?.url && (
        <img src={optimizeImage(category.image.url, 500)} alt="" loading="lazy" />
      )}
      <span className="category-name">{category.name}</span>
    </Link>
  );
}
