const { z } = require("zod");

const createCouponSchema = z
  .object({
    code: z.string().trim().min(3, "Code must be at least 3 characters"),
    type: z.enum(["percentage", "fixed"]),
    value: z.number().positive("Value must be greater than 0"),
    minOrderValue: z.number().min(0, "Minimum order amount cannot be negative").optional().default(0),
    maxDiscount: z.number().positive("Maximum discount amount must be greater than 0").optional(),
    expiresAt: z.coerce.date({ message: "A valid expiry date is required" }),
    usageLimit: z.number().int("Usage limit must be a whole number").positive("Usage limit must be at least 1").optional(),
    isActive: z.boolean().optional().default(true),
  })
  .refine((data) => data.type !== "percentage" || data.value <= 100, {
    message: "Percentage value cannot exceed 100",
    path: ["value"],
  });

// .partial() can't follow .refine() (same reason as product.validators.js),
// so the update schema is built directly.
const updateCouponSchema = z
  .object({
    type: z.enum(["percentage", "fixed"]).optional(),
    value: z.number().positive("Value must be greater than 0").optional(),
    minOrderValue: z.number().min(0, "Minimum order amount cannot be negative").optional(),
    maxDiscount: z.number().positive("Maximum discount amount must be greater than 0").nullable().optional(),
    expiresAt: z.coerce.date({ message: "A valid expiry date is required" }).optional(),
    usageLimit: z.number().int("Usage limit must be a whole number").positive("Usage limit must be at least 1").nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => data.type !== "percentage" || data.value == null || data.value <= 100, {
    message: "Percentage value cannot exceed 100",
    path: ["value"],
  });

module.exports = { createCouponSchema, updateCouponSchema };
