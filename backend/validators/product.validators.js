const { z } = require("zod");

const variantSchema = z.object({
  type: z.string().trim().min(1, "Variant type is required"),
  value: z.string().trim().min(1, "Variant value is required"),
  stock: z.number().int().min(0, "Variant stock cannot be negative"),
  priceModifier: z.number().optional().default(0),
});

// Matches what POST /api/upload/images returns — the frontend uploads files
// first, gets these back, then sends them here as part of the product payload.
const imageSchema = z.object({
  url: z.string().trim().min(1, "Image url is required"),
  publicId: z.string().trim().min(1, "Image publicId is required"),
});

const createProductSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    category: z.string().trim().min(1, "Category is required"),
    brand: z.string().trim().optional(),
    images: z.array(imageSchema).min(1, "At least one product image is required"),
    price: z.number().positive("Price must be greater than 0"),
    discountPrice: z.number().positive("discountPrice must be greater than 0").optional(),
    sku: z.string().trim().min(1, "SKU is required"),
    stock: z.number().int().min(0, "Stock cannot be negative").default(0),
    variants: z.array(variantSchema).optional().default([]),
    specifications: z.record(z.string(), z.string()).optional().default({}),
  })
  .refine((data) => data.discountPrice == null || data.discountPrice < data.price, {
    message: "discountPrice must be lower than price",
    path: ["discountPrice"],
  });

const updateProductSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters").optional(),
    category: z.string().trim().min(1, "Category is required").optional(),
    brand: z.string().trim().optional(),
    images: z.array(imageSchema).min(1, "At least one product image is required").optional(),
    price: z.number().positive("Price must be greater than 0").optional(),
    discountPrice: z.number().positive("discountPrice must be greater than 0").nullable().optional(),
    sku: z.string().trim().min(1, "SKU is required").optional(),
    stock: z.number().int().min(0, "Stock cannot be negative").optional(),
    variants: z.array(variantSchema.extend({ _id: z.string().regex(/^[a-f\d]{24}$/i).optional() })).optional(),
    specifications: z.record(z.string(), z.string()).optional(),
  })
  .refine((data) => data.discountPrice == null || data.price == null || data.discountPrice < data.price, {
    message: "discountPrice must be lower than price",
    path: ["discountPrice"],
  });

module.exports = { createProductSchema, updateProductSchema };