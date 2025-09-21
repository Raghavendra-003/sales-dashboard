
import mongoose from "mongoose";
import dotenv from "dotenv";
import Customer from "./models/Customer.js";
import Product from "./models/Product.js";
import Order from "./models/Order.js";

dotenv.config();

// --- Connect to MongoDB ---
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected for seeding"))
  .catch((err) => console.error(err));

const regions = ["North", "South", "East", "West"];
const categories = ["Electronics", "Clothing", "Home", "Sports", "Books"];

// --- Helper function to get random integer ---
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

// --- Helper function to get random date in last 2 years ---
const randomDate = () => {
  const end = new Date();
  const start = new Date();
  start.setFullYear(end.getFullYear() - 2);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const seed = async () => {
  try {
    // --- Clear existing data ---
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});

    console.log("Cleared existing data...");

    // --- Create Customers ---
    const customers = [];
    for (let i = 1; i <= 20; i++) {
      const customer = new Customer({
        name: `Customer ${i}`,
        email: `customer${i}@example.com`,
        region: regions[randomInt(0, regions.length - 1)],
      });
      customers.push(customer);
    }
    await Customer.insertMany(customers);
    console.log("Inserted customers");

    // --- Create Products ---
    const products = [];
    for (let i = 1; i <= 15; i++) {
      const product = new Product({
        name: `Product ${i}`,
        category: categories[randomInt(0, categories.length - 1)],
        price: randomInt(100, 2000),
      });
      products.push(product);
    }
    await Product.insertMany(products);
    console.log("Inserted products");

    // --- Create Orders ---
    const orders = [];
    for (let i = 0; i < 100; i++) {
      const customer = customers[randomInt(0, customers.length - 1)];
      const numItems = randomInt(1, 5);
      const items = [];
      for (let j = 0; j < numItems; j++) {
        const product = products[randomInt(0, products.length - 1)];
        items.push({
          productId: product._id,
          quantity: randomInt(1, 5),
          price: product.price,
        });
      }

      const order = new Order({
        customerId: customer._id,
        items,
        orderDate: randomDate(),
        region: customer.region,
      });
      orders.push(order);
    }
    await Order.insertMany(orders);
    console.log("Inserted orders");

    console.log("✅ Seeding completed!");
    mongoose.connection.close();
  } catch (error) {
    console.error(error);
  }
};

seed();
