const { z } = require("zod");

const addItemSchema = z.object({
  productId: z.string().trim().min(1, "productId is required"),
  variantId: z.string().trim().optional(),
  quantity: z.number().int().min(1, "Quantity must be at least 1").default(1),
});

const updateItemSchema = z.object({
  // To remove an item, use DELETE /api/cart/items/:itemId instead of quantity 0.
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

module.exports = { addItemSchema, updateItemSchema };