const { z } = require("zod");

// Matches what POST /api/upload/images returns.
const imageSchema = z.object({
  url: z.string().trim().min(1, "Image url is required"),
  publicId: z.string().trim().min(1, "Image publicId is required"),
});

const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  image: imageSchema.optional(),
  parent: z.string().trim().optional(),
});

const updateCategorySchema = createCategorySchema.partial().extend({ parent: z.string().trim().nullable().optional() });

module.exports = { createCategorySchema, updateCategorySchema };