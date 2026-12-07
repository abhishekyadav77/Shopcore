import { Link } from "react-router-dom";
import PriceTag from "./PriceTag";
import RatingStars from "./RatingStars";
import ProductPhoto from "./ProductPhoto";
import { discountPercent, isOutOfStock } from "../utils/format";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product }) {
  const image = product.images?.[0]?.url;
  const outOfStock = isOutOfStock(product);
  const off = discountPercent(product.price, product.discountPrice);

  return (
    <article className="product-card surface">
      <Link to={`/products/${product.slug}`} className="product-card-link">
        <div className="product-image">
          <ProductPhoto src={image} width={500} lazy />
          {off > 0 && (
            <span className="sale-label absolute top-2 left-2 text-xs font-semibold px-2 py-1 rounded-full">
              {off}% off
            </span>
          )}
          {outOfStock && (
            <span className="absolute bottom-2 right-2 bg-gray-900 text-white text-xs font-medium px-2 py-1 rounded">
              Out of stock
            </span>
          )}
        </div>

        <div className="product-card-body">
          {product.brand && <span className="text-xs text-gray-600">{product.brand}</span>}
          <h3 className="product-card-title text-sm font-semibold text-gray-900 line-clamp-2 break-words">{product.name}</h3>
          <RatingStars rating={product.ratingAvg} count={product.reviewCount} />
          <div className="mt-auto pt-1">
            <PriceTag price={product.price} discountPrice={product.discountPrice} />
          </div>
        </div>
      </Link>
      <WishlistButton productId={product._id} />
    </article>
  );
}
