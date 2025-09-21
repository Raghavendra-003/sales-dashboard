// backend/controllers/analyticsController.js
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import AnalyticsReport from "../models/AnalyticsReport.js";

export const getAnalyticsReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = new Date(startDate);
    const end = new Date(endDate);

    // --- Total Orders, Revenue, Avg Order Value ---
    const orders = await Order.find({ orderDate: { $gte: start, $lte: end } });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.price * i.quantity, 0),
      0
    );
    const avgOrderValue = totalOrders > 0 ? +(totalRevenue / totalOrders).toFixed(2) : 0;

    // --- Top Products ---
    const topProductsAgg = await Order.aggregate([
      { $match: { orderDate: { $gte: start, $lte: end } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.productId", sales: { $sum: "$items.quantity" } } },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      { $project: { _id: 0, name: "$product.name", sales: 1 } },
      { $sort: { sales: -1 } },
      { $limit: 5 },
    ]);

    // --- Top Customers ---
    const topCustomersAgg = await Order.aggregate([
      { $match: { orderDate: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: "$customerId",
          totalSpent: {
            $sum: {
              $sum: {
                $map: { input: "$items", as: "i", in: { $multiply: ["$$i.price", "$$i.quantity"] } },
              },
            },
          },
        },
      },
      {
        $lookup: {
          from: "customers",
          localField: "_id",
          foreignField: "_id",
          as: "customer",
        },
      },
      { $unwind: "$customer" },
      { $project: { _id: 0, name: "$customer.name", totalSpent: 1 } },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
    ]);

    // --- Region-wise Stats ---
    const regionStatsAgg = await Order.aggregate([
      { $match: { orderDate: { $gte: start, $lte: end } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$region",
          revenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
        },
      },
    ]);
    const regionWiseStats = {};
    regionStatsAgg.forEach((r) => (regionWiseStats[r._id] = r.revenue));

    // --- Category-wise Stats ---
    const categoryStatsAgg = await Order.aggregate([
      { $match: { orderDate: { $gte: start, $lte: end } } },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          revenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
        },
      },
    ]);
    const categoryWiseStats = {};
    categoryStatsAgg.forEach((c) => (categoryWiseStats[c._id] = c.revenue));

    // --- Final Report ---
    const report = {
      reportDate: new Date(),
      startDate,
      endDate,
      totalOrders,
      totalRevenue,
      avgOrderValue,
      topProducts: topProductsAgg.map((p) => ({ name: p.name, sales: p.sales })),
      topCustomers: topCustomersAgg.map((c) => ({ name: c.name, totalSpent: c.totalSpent })),
      regionWiseStats,
      categoryWiseStats,
      createdAt: new Date(),
    };

    // ✅ Save to analytics_reports collection
    const savedReport = await AnalyticsReport.create(report);

    // ✅ Return response
    res.json(savedReport);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate analytics report" });
  }
};
