import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ImageGallery from "./ImageGallery";
import PriceTag from "./PriceTag";
import RatingStars from "./RatingStars";
import QuantityStepper from "./QuantityStepper";
import WishlistButton from "./WishlistButton";
import { effectivePrice } from "../utils/format";
import { addToCart } from "../store/cartSlice";

const LOW_STOCK_THRESHOLD = 5;

function availability(product, variant) {
  const hasVariants = product.variants?.length > 0;
  if (hasVariants && !variant) return { text: "Select an option to see availability", tone: "text-gray-500" };

  const stock = hasVariants ? variant.stock : product.stock;
  if (stock <= 0) return { text: "Out of stock", tone: "text-red-600" };
  if (stock <= LOW_STOCK_THRESHOLD) return { text: `Only ${stock} left`, tone: "text-amber-600" };
  return { text: "In stock", tone: "text-green-700" };
}

// Purely presentational: takes a product, owns only UI state (which image,
// which variant, quantity, add-to-cart status). Data fetching lives in
// pages/ProductDetails.jsx; the actual cart mutation lives in cartSlice.
export default function ProductDetailsView({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addState, setAddState] = useState("idle"); // idle | adding | added | error
  const [addError, setAddError] = useState(null);

  const variants = product.variants || [];
  const variant = variants.find((v) => v._id === variantId) || null;
  const stockInfo = availability(product, variant);
  const hasVariants = variants.length > 0;
  const stock = hasVariants ? variant?.stock ?? 0 : product.stock;

  const selectVariant = (id) => {
    setVariantId(id);
    setQuantity(1); // a new variant has its own stock — don't carry over a quantity that might now exceed it
    setAddState("idle");
  };

  const needsVariantChoice = hasVariants && !variant;
  const canAddToCart = !needsVariantChoice && stock > 0 && addState !== "adding";

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setAddState("adding");
    setAddError(null);
    try {
      await dispatch(addToCart({ productId: product._id, variantId: variant?._id, quantity })).unwrap();
      setAddState("added");
    } catch (err) {
      setAddState("error");
      setAddError(err);
    }
  };

  // Display-only: the server recalculates every price again at checkout (Phase 10).
  const base = effectivePrice(product);
  const shownPrice = base + (variant?.priceModifier || 0);
  const shownOriginal = product.discountPrice != null ? product.price + (variant?.priceModifier || 0) : shownPrice;

  const typeCount = new Set(variants.map((v) => v.type)).size;
  const specs = Object.entries(product.specifications || {});

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-sm text-gray-600 mb-4">
        <Link to="/" className="text-link">Home</Link>
        {product.category && (
          <>
            {" / "}
            <Link to={`/category/${product.category.slug}`} className="text-link">
              {product.category.name}
            </Link>
          </>
        )}
        {" / "}
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 items-start gap-5 lg:gap-8">
        <ImageGallery images={product.images} alt={product.name} />

        <div className="surface panel flex flex-col gap-4">
          {product.brand && <span className="text-sm uppercase tracking-wide text-gray-500">{product.brand}</span>}
          <h1 className="page-title break-words">{product.name}</h1>
          <RatingStars rating={product.ratingAvg} count={product.reviewCount} />
          <PriceTag price={shownOriginal} discountPrice={product.discountPrice != null ? shownPrice : undefined} size="lg" />

          {variants.length > 0 && (
            <div>
              <h2 className="text-sm font-medium text-gray-900 mb-2">
                {typeCount === 1 ? `Select ${variants[0].type}` : "Select an option"}
              </h2>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {variants.map((v) => {
                  const selected = v._id === variantId;
                  const soldOut = v.stock <= 0;
                  return (
                    <button
                      key={v._id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={soldOut}
                      onClick={() => selectVariant(v._id)}
                      className={`px-3 py-1.5 text-sm rounded-md border ${
                        selected ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]" : "border-gray-300 text-gray-800"
                      } ${soldOut ? "opacity-40 line-through cursor-not-allowed" : "hover:border-gray-500"}`}
                    >
                      {typeCount > 1 ? `${v.type}: ${v.value}` : v.value}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className={`text-sm font-medium ${stockInfo.tone}`}>{stockInfo.text}</p>

          <div className="flex flex-col gap-3">
            {!needsVariantChoice && stock > 0 && (
              <QuantityStepper value={quantity} onChange={setQuantity} max={stock} disabled={addState === "adding"} />
            )}

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canAddToCart}
                className="button button-primary w-full sm:w-auto"
              >
                {addState === "adding" ? "Adding…" : user ? "Add to cart" : "Log in to add to cart"}
              </button>
              <WishlistButton productId={product._id} variant="inline" />
            </div>

            {addState === "added" && (
              <p className="text-sm text-green-700">
                Added to cart. <Link to="/cart" className="text-link">View cart</Link>
              </p>
            )}
            {addState === "error" && <p className="text-sm text-red-600">{addError}</p>}
          </div>

          <section>
            <h2 className="text-sm font-medium text-gray-900 mb-1">Description</h2>
            <p className="text-sm text-gray-700 whitespace-pre-line">{product.description}</p>
          </section>

          {specs.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-gray-900 mb-2">Specifications</h2>
              <table className="w-full table-fixed break-words text-sm border border-gray-200 rounded-md">
                <tbody>
                  {specs.map(([key, value]) => (
                    <tr key={key} className="border-b border-gray-200 last:border-0">
                      <th scope="row" className="text-left font-medium text-gray-600 bg-gray-50 px-3 py-2 w-1/3 capitalize">
                        {key}
                      </th>
                      <td className="px-3 py-2 text-gray-800">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}