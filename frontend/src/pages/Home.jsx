import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import ProductGrid from "../components/ProductGrid";
import CategoryCard from "../components/CategoryCard";

export default function Home() {
  useDocumentTitle("Home");

  const categories = useApi(() => categoryService.list({ limit: 8 }), []);
  const latest = useApi(() => productService.list({ limit: 8 }), []);
  const categoryList = categories.data?.data || [];

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <section className="home-hero">
        <h1>Shop at ShopCore</h1>
        <p className="mt-3 max-w-lg text-gray-700">
          Browse our latest products and shop by category.
        </p>
        <Link to="/products" className="button button-primary mt-5">
          Shop now
        </Link>
      </section>

      {categoryList.length > 0 && (
        <section aria-labelledby="home-categories">
          <h2 id="home-categories" className="section-title mb-4">Shop by category</h2>
          <div className="catalog-grid">
            {categoryList.map((c) => (
              <CategoryCard key={c._id} category={c} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="home-latest">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 id="home-latest" className="section-title">New arrivals</h2>
          <Link to="/products" className="text-link text-sm">View all</Link>
        </div>
        <ProductGrid
          products={latest.data?.data}
          loading={latest.loading}
          error={latest.error}
          onRetry={latest.reload}
          emptyMessage="No products have been added yet."
        />
      </section>
    </div>
  );
}