import React, { useState, useEffect, useRef } from "react";
import "../Components/CSS/DashboardLayout.css";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaUsers,
  FaStore,
  FaCreditCard,
  FaTachometerAlt,
  FaSignOutAlt,
  FaShoppingCart,
  FaSearch,
  FaBell,
  FaChevronDown,
  FaCog,
  FaUserShield,
  FaTint
} from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import adminApi from "../services/api";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768);
  const [adminUser, setAdminUser] = useState({ name: "Admin", email: "admin@jalmitra.com", role: "Super Admin" });
  const [quickSearch, setQuickSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const user = adminApi.getStoredAdmin();
    if (user) {
      setAdminUser(user);
    }
    adminApi.getStats().then((stats) => {
      if (stats?.recentOrders) {
        setRecentNotifs(stats.recentOrders.slice(0, 4));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      adminApi.logout();
      navigate("/");
    }
  };

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes("user") || q.includes("cust")) navigate("/user");
    else if (q.includes("sup")) navigate("/supplier");
    else if (q.includes("sub") || q.includes("plan")) navigate("/subscription");
    else navigate("/orders");
    setQuickSearch("");
  };

  const menuItems = [
    { title: "Dashboard", path: "/dashboard", icon: <FaTachometerAlt /> },
    { title: "All Orders", path: "/orders", icon: <FaShoppingCart /> },
    { title: "Users", path: "/user", icon: <FaUsers /> },
    { title: "Suppliers", path: "/supplier", icon: <FaStore /> },
    { title: "Subscriptions", path: "/subscription", icon: <FaCreditCard /> }
  ];

  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

  return (
    <div className={`dashboardLayout-outer ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      {sidebarOpen && isMobile && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboardLayout-sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="dashboard-top">
          <div className="sidebar-logo">
            <FaTint style={{ fontSize: "18px", color: "#ffffff" }} />
          </div>
          {(sidebarOpen || isMobile) && (
            <div className="sidebar-brand-text">
              <h2>JalMitra</h2>
              <p>Admin Panel</p>
            </div>
          )}
        </div>

        <div className="sidebar-section-title">
          {(sidebarOpen || isMobile) && "MAIN MENU"}
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={!sidebarOpen ? item.title : ""}
              onClick={() => {
                if (window.innerWidth <= 768) setSidebarOpen(false);
              }}
              className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}
            >
              <span className="sidebar-menu-icon">{item.icon}</span>
              {(sidebarOpen || isMobile) && <span>{item.title}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={handleLogout} title={!sidebarOpen ? "Logout" : ""}>
            <FaSignOutAlt />
            {(sidebarOpen || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="dashboardLayout-main">
        <header className="dashboardLayout-header">
          <div className="header-first">
            <button
              type="button"
              className="dashboard-toggle-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <IoCloseSharp /> : <FaBars />}
            </button>

            <form className="topbar-search" onSubmit={handleQuickSearchSubmit}>
              <FaSearch />
              <input
                type="text"
                placeholder="Jump to orders, users, suppliers..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
              <span className="topbar-search-kbd">↵</span>
            </form>
          </div>

          <div className="topbar-right" ref={dropdownRef}>
            {/* Notification Bell */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="topbar-icon-btn"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setMenuOpen(false);
                }}
                aria-label="Notifications"
              >
                <FaBell />
                {recentNotifs.length > 0 && (
                  <span className="topbar-notif-badge">{recentNotifs.length}</span>
                )}
              </button>

              {notifOpen && (
                <div className="topbar-dropdown topbar-notif-dropdown">
                  <div className="dropdown-header-meta" style={{ paddingTop: 2 }}>
                    <strong>Recent Platform Activity</strong>
                    <span>Latest orders &amp; updates</span>
                  </div>
                  {recentNotifs.length === 0 ? (
                    <div style={{ padding: "12px 8px", fontSize: "12px", color: "var(--text-muted)" }}>
                      No recent activity.
                    </div>
                  ) : (
                    recentNotifs.map((ord) => (
                      <div
                        key={ord.orderId || ord.id}
                        className="notif-mini-item"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate("/orders");
                        }}
                      >
                        <strong>Order #{ord.orderId || ord.id} · {ord.status || "Placed"}</strong>
                        <span>{ord.userDetails?.name || "Customer"} — ₹{ord.totalPrice || 30}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Avatar Dropdown */}
            <div className="dashboard-Layout-Admin">
              <button
                type="button"
                className="admin-profile-trigger"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
              >
                <div className="dashboard-admin-avatar">
                  {(adminUser.name || "A").charAt(0).toUpperCase()}
                </div>
                <div className="dashboard-admin-info">
                  <h4>{adminUser.name || "Admin"}</h4>
                  <p>{adminUser.role || "Super Admin"}</p>
                </div>
                <FaChevronDown style={{ fontSize: "10px", color: "var(--text-muted)" }} />
              </button>

              {menuOpen && (
                <div className="topbar-dropdown">
                  <div className="dropdown-header-meta">
                    <strong>{adminUser.name || "Admin"}</strong>
                    <span>{adminUser.email || "admin@jalmitra.com"}</span>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item-btn"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/dashboard");
                    }}
                  >
                    <FaUserShield /> Profile &amp; Overview
                  </button>
                  <button
                    type="button"
                    className="dropdown-item-btn"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/subscription");
                    }}
                  >
                    <FaCog /> Plan Settings
                  </button>
                  <button
                    type="button"
                    className="dropdown-item-btn danger"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="dashboardLayout-content saas-page-enter">
          {children}
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;
