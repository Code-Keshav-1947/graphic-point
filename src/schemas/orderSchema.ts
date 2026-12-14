import { z } from "zod";

export const OrderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  dimensions: z
    .object({
      widthFt: z.number().positive("Width must be greater than 0"),
      heightFt: z.number().positive("Height must be greater than 0"),
    })
    .optional(),
  finishLabel: z.string().trim().optional(),
  artworkUrl: z
    .string()
    .trim()
    .url("Invalid artwork URL")
    .optional()
    .or(z.literal("")),
  needsDesigner: z.boolean().optional().default(false),
});

export const DeliveryAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Recipient name is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  street: z.string().trim().min(4, "Street / landmark address is required"),
  city: z.string().trim().min(2).default("Baraut"),
  state: z.string().trim().min(2).default("Uttar Pradesh"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
});

export const CreateOrderSchema = z
  .object({
    items: z
      .array(OrderItemInputSchema)
      .min(1, "At least one item is required"),
    fulfillmentType: z
      .enum(["STORE_PICKUP", "DELIVERY"])
      .default("STORE_PICKUP"),
    deliveryAddress: DeliveryAddressSchema.optional(),
    paymentMethod: z.enum(["ONLINE", "PAY_AT_SHOP"]).default("ONLINE"),
    customerNotes: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) =>
      data.fulfillmentType !== "DELIVERY" || Boolean(data.deliveryAddress),
    {
      message: "Delivery address is required when fulfillmentType is DELIVERY",
      path: ["deliveryAddress"],
    },
  );

export const UpdateOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "DESIGN_REVIEW",
    "PRINTING",
    "READY_FOR_PICKUP",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;
