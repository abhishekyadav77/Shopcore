const { z } = require("zod");

const quoteSchema = z.object({
  addressId: z.string().trim().min(1, "addressId is required"),
  couponCode: z.string().trim().min(1).optional(),
});

const orderSchema = quoteSchema.extend({
  requestId: z.uuid(),
  totalPaise: z.number().int().min(0),
});

module.exports = { quoteSchema, orderSchema };