// src/pages/AnalyticsDashboard.js
import React, { useState, useEffect } from "react";
import axios from "axios";

function Dashboard() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/reports?startDate=2024-01-01&endDate=2024-12-31"
        );
        setReport(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!report) return <p>No report available.</p>;

  return (
    <div>
      <h2>Sales Analytics Dashboard</h2>
      <p>
        From {report.startDate} to {report.endDate}
      </p>
      <p>Total Orders: {report.totalOrders}</p>
      <p>Total Revenue: ₹{report.totalRevenue}</p>
      <p>Avg Order Value: ₹{report.avgOrderValue}</p>

      <h3>Top Products</h3>
      <ul>
        {report.topProducts.map((p, i) => (
          <li key={i}>
            {p.name} ({p.sales} sold)
          </li>
        ))}
      </ul>

      <h3>Top Customers</h3>
      <ul>
        {report.topCustomers.map((c, i) => (
          <li key={i}>
            {c.name} (₹{c.totalSpent})
          </li>
        ))}
      </ul>

      <h3>Revenue by Region</h3>
      <pre>{JSON.stringify(report.regionWiseStats, null, 2)}</pre>

      <h3>Revenue by Category</h3>
      <pre>{JSON.stringify(report.categoryWiseStats, null, 2)}</pre>
    </div>
  );
}

export default Dashboard;
