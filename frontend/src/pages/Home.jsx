import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import ProductGrid from "../components/ProductGrid";
import CategoryCard from "../components/CategoryCard";
import ErrorState from "../components/ErrorState";

const images = import.meta.env.BASE_URL + "images/";

export default function Home() {
  useDocumentTitle("Home");

  const categories = useApi(() => categoryService.list({ limit: 8 }), []);
  const latest = useApi(() => productService.list({ limit: 8 }), []);
  const categoryList = categories.data?.data || [];
  const showCategories = categories.loading || categories.error || categoryList.length > 0;

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="welcome-title">
        <div className="home-hero-copy">
          <h1 id="welcome-title">Everyday essentials</h1>
          <p>Browse books, home goods, fashion, and tech in one place.</p>
          <div className="home-hero-actions">
            <Link to="/products" className="button home-hero-button">
              Browse products <span aria-hidden="true">→</span>
            </Link>
            {showCategories && <a href="#shop-by-category" className="home-hero-link">Shop by category</a>}
          </div>
        </div>
        <picture className="home-hero-media">
          <source media="(max-width: 639px)" srcSet={images + "storefront-mobile.webp"} />
          <img src={images + "storefront-desktop.webp"} width={1440} height={1080} alt="" fetchPriority="high" />
        </picture>
      </section>

      {showCategories && (
        <section id="shop-by-category" aria-labelledby="home-categories">
          <h2 id="home-categories" className="section-title home-section-title">Shop by category</h2>
          {categories.error ? <ErrorState message={categories.error} onRetry={categories.reload} /> : (
            <div className="catalog-grid category-grid">
              {categories.loading && <span className="sr-only" role="status">Loading categories…</span>}
              {categories.loading
                ? Array.from({ length: 4 }, (_, i) => <div key={i} className="category-skeleton surface skeleton" aria-hidden="true" />)
                : categoryList.map((category) => <CategoryCard key={category._id} category={category} />)}
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="home-latest">
        <div className="home-section-header">
          <h2 id="home-latest" className="section-title home-section-title">New arrivals</h2>
          <Link to="/products" className="text-link text-sm">View all products <span aria-hidden="true">→</span></Link>
        </div>
        <ProductGrid
          products={latest.data?.data}
          loading={latest.loading}
          error={latest.error}
          onRetry={latest.reload}
          skeletonCount={4}
          emptyMessage="Check back for new products."
        />
      </section>
    </div>
  );
}
