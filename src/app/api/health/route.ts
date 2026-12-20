import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/dbConnect";

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
