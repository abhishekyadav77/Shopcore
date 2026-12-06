import { NavLink } from "react-router-dom";

export default function CategoryChips({ categories = [] }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Categories">
      <NavLink to="/products" end className="category-chip">All products</NavLink>
      {categories.map((category) => (
        <NavLink key={category._id} to={`/category/${category.slug}`} className="category-chip">
          {category.name}
        </NavLink>
      ))}
    </nav>
  );
}
