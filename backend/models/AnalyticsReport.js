import mongoose from "mongoose";

const analyticsReportSchema = new mongoose.Schema({
  reportDate: Date,
  startDate: Date,
  endDate: Date,
  totalOrders: Number,
  totalRevenue: Number,
  avgOrderValue: Number,
  topProducts: [
    {
      name: String,
      sales: Number,
    },
  ],
  topCustomers: [
    {
      name: String,
      totalSpent: Number,
    },
  ],
  regionWiseStats: Object,
  categoryWiseStats: Object,
  createdAt: Date,
});

export default mongoose.model("AnalyticsReport", analyticsReportSchema);
