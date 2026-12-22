import { NextRequest, NextResponse } from "next/server";
import Product from "@/models/product";
import connectDB from "@/lib/dbConnect";
import { auth } from "../../../lib/auth";
import { ProductCreateSchema } from "../../../schemas/productSchema";

connectDB();

export async function GET(req: NextRequest) {
  try {
    const user = await auth();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Apply pagination and filtering logic here if needed
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const skip = (page - 1) * limit;
    const products = await Product.find({ isActive: true })
      .skip(skip)
      .limit(limit)
      .lean();
    return NextResponse.json({
      products,
      meta: {
        page,
        limit,
        total: await Product.countDocuments({ isActive: true }),
      },
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await auth();
    if (!user || !user.user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await ProductCreateSchema.parseAsync(await req.json());
    if (!body) {
      return NextResponse.json(
        { error: "Invalid product data" },
        { status: 400 },
      );
    }
    const product = new Product(body);
    await product.save();
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await auth();
    if (!user || !user.user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await ProductCreateSchema.parseAsync(await req.json());
    const productId = req.nextUrl.searchParams.get("id");
    if (!body || !productId) {
      return NextResponse.json(
        { error: "Invalid product data or missing ID" },
        { status: 400 },
      );
    }
    const updatedProduct = await Product.findByIdAndUpdate(productId, body, {
      new: true,
      runValidators: true,
    });
    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: updatedProduct }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await auth();
    if (!user || !user.user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const productId = req.nextUrl.searchParams.get("id");
    if (!productId) {
      return NextResponse.json(
        { error: "Missing product ID" },
        { status: 400 },
      );
    }
    const deletedProduct = await Product.findByIdAndDelete(productId);
    if (!deletedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Product deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    );
  }
}
