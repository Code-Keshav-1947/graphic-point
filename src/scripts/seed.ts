import "dotenv/config";
import connectDB from "../lib/dbConnect";
import User from "../models/user";
import Product from "../models/product";
import { hashPassword } from "../lib/password";

async function seed() {
  await connectDB();

  const adminEmail = "admin@graphicpointbaraut.in";
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: "Graphic Point Admin",
      email: adminEmail,
      phone: "9759706694",
      password: await hashPassword("AdminPass123"),
      isAdmin: true,
    });
  }

  console.log("Seed complete");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
