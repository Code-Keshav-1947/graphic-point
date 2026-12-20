import { z } from "zod";

export const PrintCategoryEnum = z.enum([
  "COMMERCIAL_OFFSET",
  "FLEX_SIGNAGE",
  "PERSONALIZED_GIFTS",
  "EVENT_STATIONERY",
  "SCHOOL_SUPPLIES",
]);

export const ProductCreateSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]+$/,
      "Slug can only contain lowercase letters, numbers, and hyphens",
    ),
  category: PrintCategoryEnum,
  description: z.string().optional().default(""),
  images: z.array(z.string().url()).optional().default([]),
  pricingType: z.enum(["PER_SQFT", "QUANTITY"]),
  baseRate: z.number().nonnegative("Base rate must be 0 or higher"),
  minQuantity: z.number().int().min(1).default(1),
  finishOptions: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        multiplier: z.number().positive().default(1),
      }),
    )
    .optional()
    .default([]),
  requiresArtwork: z.boolean().default(true),
  designFee: z.number().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

export const ProductUpdateSchema = ProductCreateSchema.partial();

export type ProductCreateInput = z.infer<typeof ProductCreateSchema>;
export type ProductUpdateInput = z.infer<typeof ProductUpdateSchema>;
