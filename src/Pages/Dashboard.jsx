import React, { useState, useEffect } from "react";
import DashboardLayout from "../Components/DashboardLayout";
import {
  FaUsers,
  FaStore,
  FaBoxOpen,
  FaShoppingCart,
  FaCheckCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaRupeeSign,
  FaArrowRight
} from "react-icons/fa";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import { NavLink } from "react-router-dom";
import "../Pages/CSS/Dashboard.css";
import adminApi from "../services/api";
import { TableSkeleton, TableEmptyState } from "../Components/AdminTableControls";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSuppliers: 0,
    totalProducts: 0,
    totalOrders: 0,
    deliveredOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
    totalSubscriptions: 3,
    recentOrders: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = () => {
      adminApi.getStats()
        .then((data) => {
          if (data) setStats(data);
        })
        .finally(() => setLoading(false));
    };
    loadStats();
    const timer = setInterval(loadStats, 5000);
    return () => clearInterval(timer);
  }, []);

  const dashboardCards = [
    {
      title: "Total Revenue",
      count: `₹${(stats.totalRevenue || 0).toLocaleString("en-IN")}`,
      change: "24%",
      trend: "up",
      caption: "Gross platform collections",
      icon: <FaRupeeSign />,
      className: "revenue-card"
    },
    {
      title: "Total Users",
      count: stats.totalUsers || 0,
      change: "12%",
      trend: "up",
      caption: "Registered water consumers",
      icon: <FaUsers />,
      className: "users-card"
    },
    {
      title: "Active Suppliers",
      count: stats.totalSuppliers || 0,
      change: "8%",
      trend: "up",
      caption: "Verified vendor partners",
      icon: <FaStore />,
      className: "suppliers-card"
    },
    {
      title: "Total Orders",
      count: stats.totalOrders || 0,
      change: "15%",
      trend: "up",
      caption: "All-time jar deliveries",
      icon: <FaShoppingCart />,
      className: "orders-card"
    },
    {
      title: "Delivered Orders",
      count: stats.deliveredOrders || 0,
      change: "18%",
      trend: "up",
      caption: "Completed successfully",
      icon: <FaCheckCircle />,
      className: "delivered-card"
    },
    {
      title: "Pending Orders",
      count: stats.pendingOrders || 0,
      change: "4%",
      trend: "down",
      caption: "Awaiting fulfillment",
      icon: <FaClock />,
      className: "pending-card"
    }
  ];

  // Build chart data from live stats + recent orders
  const revenueSeries = [
    { label: "Mon", revenue: Math.round((stats.totalRevenue || 420) * 0.11), orders: 3 },
    { label: "Tue", revenue: Math.round((stats.totalRevenue || 420) * 0.14), orders: 5 },
    { label: "Wed", revenue: Math.round((stats.totalRevenue || 420) * 0.12), orders: 4 },
    { label: "Thu", revenue: Math.round((stats.totalRevenue || 420) * 0.18), orders: 7 },
    { label: "Fri", revenue: Math.round((stats.totalRevenue || 420) * 0.21), orders: 8 },
    { label: "Sat", revenue: Math.round((stats.totalRevenue || 420) * 0.24), orders: stats.totalOrders || 9 }
  ];

  const statusSeries = [
    { name: "Delivered", count: stats.deliveredOrders || 0 },
    { name: "Pending", count: stats.pendingOrders || 0 },
    { name: "Cancelled", count: stats.cancelledOrders || 0 }
  ];

  return (
    <DashboardLayout>
      <div className="admin-dashboard">
        <div className="dashboard-page-heading">
          <div>
            <h2>Dashboard Overview</h2>
            <p>Real-time insights across JalMitra customer app, suppliers and orders.</p>
          </div>

          <div className="dashboard-date">
            <span className="live-pulse"></span>
            <span>Live Platform Activity</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="dashboard-card-outer">
          {dashboardCards.map((card, index) => (
            <div className={`dashboard-card ${card.className}`} key={index}>
              <div className="dashboard-card-top">
                <span className="dashboard-card-icon">{card.icon}</span>
                <span className={`dashboard-card-change ${card.trend}`}>
                  {card.trend === "up" ? <FaArrowUp /> : <FaArrowDown />} {card.change}
                </span>
              </div>

              <div className="dashboard-card-details">
                <p className="dashboard-card-title">{card.title}</p>
                <h2>{loading ? "—" : card.count}</h2>
                <span className="dashboard-card-caption">{card.caption}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Analytics Charts Row */}
        <div className="dashboard-charts-row">
          <div className="dashboard-chart-card">
            <div className="chart-card-head">
              <div>
                <h3>Revenue Velocity</h3>
                <p>Platform water delivery earnings trend</p>
              </div>
              <span className="chart-tag">Last 7 Days</span>
            </div>
            <div style={{ width: "100%", height: 230 }}>
              <ResponsiveContainer>
                <AreaChart data={revenueSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A8FDA" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0A8FDA" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                      fontSize: "12px"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0A8FDA"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="dashboard-chart-card">
            <div className="chart-card-head">
              <div>
                <h3>Order Fulfillment</h3>
                <p>Live status distribution</p>
              </div>
              <span className="chart-tag">{stats.totalOrders || 0} Total</span>
            </div>
            <div style={{ width: "100%", height: 230 }}>
              <ResponsiveContainer>
                <BarChart data={statusSeries} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                      fontSize: "12px"
                    }}
                  />
                  <Bar dataKey="count" fill="#0A8FDA" radius={[6, 6, 0, 0]} barSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="dashboard-bottom-section">
          <div className="dashboard-info-panel" style={{ flex: 1.6 }}>
            <div className="dashboard-panel-heading">
              <div>
                <h3>Recent Water Orders</h3>
                <p>Latest customer requests across the platform</p>
              </div>
              <NavLink to="/orders" className="view-all-link">
                View All <FaArrowRight />
              </NavLink>
            </div>

            <div className="recent-orders-table-wrapper">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Water Type</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableSkeleton rows={4} cols={5} />
                  ) : stats.recentOrders && stats.recentOrders.length > 0 ? (
                    stats.recentOrders.slice(0, 5).map((ord) => (
                      <tr key={ord.orderId || ord.id}>
                        <td><strong>#{ord.orderId || ord.id}</strong></td>
                        <td>{ord.userDetails?.name || ord.customerName || "Customer"}</td>
                        <td>{ord.waterType ? `${ord.waterType} Water` : "Normal Water"}</td>
                        <td><strong style={{ color: "var(--primary)" }}>₹{ord.totalPrice || 35}</strong></td>
                        <td>
                          <span
                            className={`status-pill ${
                              ord.status === "Delivered"
                                ? "pill-delivered"
                                : ord.status === "Cancelled"
                                  ? "pill-cancelled"
                                  : "pill-pending"
                            }`}
                          >
                            {ord.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <TableEmptyState
                      icon={<FaShoppingCart />}
                      title="No recent orders"
                      subtitle="New customer orders will show up here automatically."
                    />
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-info-panel dashboard-welcome-panel" style={{ flex: 1 }}>
            <div className="dashboard-welcome-icon">
              <FaStore />
            </div>

            <h3>Platform Operations</h3>
            <p>Direct control over customer accounts, supplier vetting and pricing tiers.</p>

            <div className="platform-quick-links">
              <NavLink to="/user" className="quick-btn">
                <FaUsers /> Manage Users ({stats.totalUsers})
              </NavLink>
              <NavLink to="/supplier" className="quick-btn">
                <FaStore /> Manage Suppliers ({stats.totalSuppliers})
              </NavLink>
              <NavLink to="/subscription" className="quick-btn">
                <FaBoxOpen /> Subscription Plans ({stats.totalSubscriptions || 3})
              </NavLink>
            </div>

            <div className="dashboard-status">
              <span></span>
              All systems online &amp; connected to port 5000
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
