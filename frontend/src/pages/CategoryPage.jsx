import { useParams } from "react-router-dom";
import ProductListing from "./ProductListing";

export default function CategoryPage() {
  const { slug } = useParams();
  // key={slug}: switching category resets the page/state instead of reusing the old one.
  return <ProductListing key={slug} categorySlug={slug} />;
}