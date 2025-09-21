// frontend/src/App.jsx
import { useEffect, useState } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function App() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/analytics?startDate=2024-01-01&endDate=2024-12-31")
      .then((res) => res.json())
      .then((data) => setReport(data))
      .catch((err) => console.error(err));
  }, []);

  if (!report) return <p>📊 Sales Analytics Dashboard<br />Loading report...</p>;

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28BFF"];

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>📊 Sales Analytics Dashboard</h1>
      <h3>From {report.startDate} to {report.endDate}</h3>

      {/* Summary */}
      <div style={{ display: "flex", gap: "2rem", marginTop: "1rem" }}>
        <div><b>Total Orders:</b> {report.totalOrders}</div>
        <div><b>Total Revenue:</b> ₹{report.totalRevenue.toLocaleString()}</div>
        <div><b>Avg Order Value:</b> ₹{report.avgOrderValue.toFixed(2)}</div>
      </div>

      {/* Top Products */}
      <h2 style={{ marginTop: "2rem" }}>🏆 Top Products</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={report.topProducts}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="sales" fill="#0088FE" />
        </BarChart>
      </ResponsiveContainer>

      {/* Top Customers */}
      <h2 style={{ marginTop: "2rem" }}>👥 Top Customers</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={report.topCustomers}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="totalSpent" fill="#00C49F" />
        </BarChart>
      </ResponsiveContainer>

      {/* Region-wise Stats */}
      <h2 style={{ marginTop: "2rem" }}>🌍 Revenue by Region</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={Object.entries(report.regionWiseStats).map(([name, value]) => ({ name, value }))}
            dataKey="value"
            cx="50%"
            cy="50%"
            outerRadius={120}
            label
          >
            {Object.keys(report.regionWiseStats).map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      {/* Category-wise Stats */}
      <h2 style={{ marginTop: "2rem" }}>🛒 Revenue by Category</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={Object.entries(report.categoryWiseStats).map(([name, value]) => ({ name, value }))}
            dataKey="value"
            cx="50%"
            cy="50%"
            outerRadius={120}
            label
          >
            {Object.keys(report.categoryWiseStats).map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
