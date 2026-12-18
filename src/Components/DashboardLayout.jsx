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
  FaTint,
  FaSyncAlt
} from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import adminApi from "../services/api";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768);
  const [adminUser, setAdminUser] = useState({ name: "Admin", email: "admin@jalmitra.com", role: "Super Admin" });
  const [quickSearch, setQuickSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adminReadNotifs") || "[]");
    } catch {
      return [];
    }
  });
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
    { title: "Users", path: "/user", icon: <FaUsers /> },
    { title: "Suppliers", path: "/supplier", icon: <FaStore /> },
    { title: "Subscriptions", path: "/subscription", icon: <FaCreditCard /> }
  ];

  const markNotifRead = (id) => {
    setReadNotifIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem("adminReadNotifs", JSON.stringify(next));
      return next;
    });
  };

  const markAllNotifsRead = () => {
    const allIds = recentNotifs.map((o) => o.orderId || o.id);
    setReadNotifIds(allIds);
    localStorage.setItem("adminReadNotifs", JSON.stringify(allIds));
  };

  const handlePageRefresh = () => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    adminApi.getStats().then((stats) => {
      if (stats?.recentOrders) {
        setRecentNotifs(stats.recentOrders.slice(0, 4));
      }
    }).catch(() => {}).finally(() => {
      setTimeout(() => setRefreshing(false), 350);
    });
  };

  const unreadNotifCount = recentNotifs.filter((o) => !readNotifIds.includes(o.orderId || o.id)).length;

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
            {/* Global Page Refresh Button */}
            <button
              type="button"
              className="topbar-icon-btn"
              onClick={handlePageRefresh}
              title="Refresh current page data"
              aria-label="Refresh page"
            >
              <FaSyncAlt style={{ transition: "transform 0.35s ease", transform: refreshing ? "rotate(360deg)" : "none" }} />
            </button>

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
                {unreadNotifCount > 0 && (
                  <span className="topbar-notif-badge">{unreadNotifCount}</span>
                )}
              </button>

              {notifOpen && (
                <div className="topbar-dropdown topbar-notif-dropdown">
                  <div className="dropdown-header-meta" style={{ paddingTop: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>Platform Activity</strong>
                      <span>{unreadNotifCount} unread updates</span>
                    </div>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotifsRead}
                        style={{
                          background: "var(--primary-light)",
                          color: "var(--primary)",
                          borderRadius: "6px",
                          padding: "4px 8px",
                          fontSize: "11px",
                          fontWeight: 600
                        }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {recentNotifs.length === 0 ? (
                    <div style={{ padding: "12px 8px", fontSize: "12px", color: "var(--text-muted)" }}>
                      No recent activity.
                    </div>
                  ) : (
                    recentNotifs.map((ord) => {
                      const nid = ord.orderId || ord.id;
                      const isRead = readNotifIds.includes(nid);
                      return (
                        <div
                          key={nid}
                          className="notif-mini-item"
                          onClick={() => markNotifRead(nid)}
                          style={{
                            background: isRead ? "transparent" : "var(--primary-light)",
                            borderLeft: isRead ? "3px solid transparent" : "3px solid var(--primary)",
                            marginBottom: "4px"
                          }}
                        >
                          <strong style={{ fontSize: "12.5px", color: "var(--text-main)", marginBottom: "2px" }}>
                            Order #{nid} · {ord.status || "Placed"}
                          </strong>
                          <span style={{ display: "block", fontSize: "11.5px", color: "var(--text-secondary)" }}>
                            Customer: {ord.userDetails?.name || "Customer"} • ₹{ord.totalPrice || 30}
                          </span>
                        </div>
                      );
                    })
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

        <section className="dashboardLayout-content saas-page-enter" key={refreshKey}>
          {children}
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;
