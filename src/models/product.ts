import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type OrderStatus =
  | "PENDING"
  | "DESIGN_REVIEW"
  | "PRINTING"
  | "READY_FOR_PICKUP"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED";
export type PaymentMethod = "ONLINE" | "PAY_AT_SHOP";
export type FulfillmentType = "STORE_PICKUP" | "DELIVERY";

export interface IOrderItem {
  product: Types.ObjectId;
  titleSnapshot: string;
  quantity: number;
  dimensions?: {
    widthFt: number;
    heightFt: number;
  };
  finishLabel?: string;
  artworkUrl?: string;
  needsDesigner: boolean;
  price: number; // Line item total (₹) computed & verified on server
}

export interface IDeliveryAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface IOrder extends Document {
  orderNumber: string; // e.g., "GP-2026-1001"
  user: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  designFeeTotal: number;
  deliveryFee: number;
  totalAmount: number;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: IDeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: OrderStatus;
  customerNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product reference is required"],
    },
    titleSnapshot: {
      type: String,
      required: [true, "Product title snapshot is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
    dimensions: {
      widthFt: { type: Number, min: [0.1, "Width must be positive"] },
      heightFt: { type: Number, min: [0.1, "Height must be positive"] },
    },
    finishLabel: {
      type: String,
      trim: true,
    },
    artworkUrl: {
      type: String,
      trim: true,
    },
    needsDesigner: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      required: [true, "Item total price is required"],
      min: [0, "Price cannot be negative"],
    },
  },
  { _id: false },
);

const DeliveryAddressSchema = new Schema<IDeliveryAddress>(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, default: "Baraut" },
    state: {
      type: String,
      required: true,
      trim: true,
      default: "Uttar Pradesh",
    },
    pincode: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: [true, "Order number is required"],
      unique: true,
      index: true,
      trim: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      index: true,
    },
    items: {
      type: [OrderItemSchema],
      required: [true, "Order must contain at least one item"],
      validate: {
        validator: (arr: IOrderItem[]) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, "Subtotal cannot be negative"],
    },
    designFeeTotal: {
      type: Number,
      default: 0,
      min: [0, "Design fee total cannot be negative"],
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: [0, "Delivery fee cannot be negative"],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Total amount cannot be negative"],
    },
    fulfillmentType: {
      type: String,
      enum: ["STORE_PICKUP", "DELIVERY"],
      required: true,
      default: "STORE_PICKUP",
    },
    deliveryAddress: {
      type: DeliveryAddressSchema,
      required: function (this: IOrder) {
        return this.fulfillmentType === "DELIVERY";
      },
    },
    paymentMethod: {
      type: String,
      enum: ["ONLINE", "PAY_AT_SHOP"],
      required: true,
      default: "ONLINE",
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED"],
      required: true,
      default: "PENDING",
      index: true,
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "PENDING",
        "DESIGN_REVIEW",
        "PRINTING",
        "READY_FOR_PICKUP",
        "COMPLETED",
        "CANCELLED",
      ],
      required: true,
      default: "PENDING",
      index: true,
    },
    customerNotes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  },
);

// Guard against model recompilation during Next.js hot reload
const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
