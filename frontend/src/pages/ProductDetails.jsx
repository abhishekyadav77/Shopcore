import { useParams, Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { productService } from "../services/productService";
import ProductReviews from "../components/ProductReviews";
import ProductDetailsView from "../components/ProductDetailsView";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";

function DetailsSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-5 lg:gap-8" role="status">
      <span className="sr-only">Loading product…</span>
      <div className="aspect-square skeleton rounded-lg" />
      <div className="flex flex-col gap-4">
        <div className="h-4 w-1/4 skeleton rounded" />
        <div className="h-8 w-3/4 skeleton rounded" />
        <div className="h-6 w-1/3 skeleton rounded" />
        <div className="h-24 w-full skeleton rounded" />
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useApi(() => productService.get(slug), [slug]);
  const product = data?.data;

  useDocumentTitle(product?.name);

  if (loading) return <DetailsSkeleton />;

  if (error) {
    // The API answers 404 with "Product not found"; anything else is a real failure.
    if (/not found/i.test(error)) {
      return (
        <EmptyState
          title="Product not found"
          message="It may have been removed or is no longer available."
          action={<Link to="/products" className="button button-primary">Browse all products</Link>}
        />
      );
    }
    return <ErrorState message={error} onRetry={reload} />;
  }

  // key={product._id}: opening a different product resets the selected variant/image.
  return (
    <>
      <ProductDetailsView key={product._id} product={product} />
      <ProductReviews key={product._id} productId={product._id} />
    </>
  );
}