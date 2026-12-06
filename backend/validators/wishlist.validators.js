const { z } = require("zod");

const addItemSchema = z.object({
  productId: z.string().trim().min(1, "productId is required"),
});

const moveToCartSchema = z.object({
  variantId: z.string().trim().optional(),
});

module.exports = { addItemSchema, moveToCartSchema };