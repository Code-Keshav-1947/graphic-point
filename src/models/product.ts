import mongoose, { Schema, Document, Model } from "mongoose";

export type PricingType = "PER_SQFT" | "QUANTITY";
export type PrintCategory =
  | "COMMERCIAL_OFFSET"
  | "FLEX_SIGNAGE"
  | "PERSONALIZED_GIFTS"
  | "EVENT_STATIONERY"
  | "SCHOOL_SUPPLIES";

export interface IProduct extends Document {
  title: string;
  slug: string;
  category: PrintCategory;
  description: string;
  images: string[];
  pricingType: PricingType;
  baseRate: number; // ₹ per sq.ft or ₹ per unit
  minQuantity: number;
  finishOptions: { label: string; multiplier: number }[];
  requiresArtwork: boolean;
  designFee: number; // e.g. ₹100 if customer needs design help
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FinishOptionSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    multiplier: { type: Number, required: true, default: 1, min: 0.1 },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "COMMERCIAL_OFFSET",
        "FLEX_SIGNAGE",
        "PERSONALIZED_GIFTS",
        "EVENT_STATIONERY",
        "SCHOOL_SUPPLIES",
      ],
      required: true,
      index: true,
    },
    description: { type: String, default: "" },
    images: { type: [String], default: [] },
    pricingType: {
      type: String,
      enum: ["PER_SQFT", "QUANTITY"],
      required: true,
    },
    baseRate: { type: Number, required: true, min: 0 },
    minQuantity: { type: Number, required: true, default: 1, min: 1 },
    finishOptions: { type: [FinishOptionSchema], default: [] },
    requiresArtwork: { type: Boolean, default: true },
    designFee: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
