const { z } = require("zod");

const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(6, "Enter a valid phone number"),
  addressLine1: z.string().trim().min(3, "Address line 1 is required"),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z.string().trim().min(3, "Postal code is required"),
  country: z.string().trim().optional(),
  isDefault: z.boolean().optional(),
});

const updateAddressSchema = addressSchema.partial();

module.exports = { addressSchema, updateAddressSchema };