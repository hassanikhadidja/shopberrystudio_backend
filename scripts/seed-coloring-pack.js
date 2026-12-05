/**
 * Removes the sample 500+ Coloring Pages Pack (id 3, BS-003) and its reviews.
 * Does not touch other products. Safe to run more than once.
 * Usage: node scripts/seed-coloring-pack.js
 */
require("dotenv").config();
const connectDB = require("../config/connectDB");
const Product = require("../models/product");
const Review = require("../models/review");

const PRODUCT_ID = 3;
const PRODUCT_CODE = "BS-003";

async function removeDemoProduct() {
  await connectDB();

  const products = await Product.deleteMany({ id: PRODUCT_ID, code: PRODUCT_CODE });
  const reviews = await Review.deleteMany({ productId: PRODUCT_ID });
  console.log(`Removed ${products.deletedCount} demo products`);
  console.log(`Removed ${reviews.deletedCount} demo reviews`);

  process.exit(0);
}

removeDemoProduct().catch((error) => {
  console.error(error);
  process.exit(1);
});
