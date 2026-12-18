import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/DashboardLayout";
import {
  FaArrowLeft,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaTint,
  FaShoppingCart,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaRupeeSign,
  FaKey,
  FaStar,
  FaCalendarAlt
} from "react-icons/fa";
import Swal from "sweetalert2";
import adminApi from "../services/api";
import { showSuccess, showError } from "../utils/notify";
import { TableSkeleton, TableEmptyState } from "../Components/AdminTableControls";

const SupplierDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getSupplierDetails(id);
      setDetails(data);
    } catch (err) {
      showError(err.message || "Failed to load supplier details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      await adminApi.updateSupplierStatus(id, newStatus);
      setDetails((prev) => ({
        ...prev,
        supplier: { ...prev.supplier, status: newStatus }
      }));
      showSuccess(`Supplier status updated to ${newStatus}`);
    } catch {
      showError("Failed to update status");
    }
  };

  const handleResetPassword = async () => {
    const { value: newPwd } = await Swal.fire({
      title: "Reset Supplier Password",
      text: `Enter new login password for ${details?.supplier?.name}`,
      input: "password",
      inputPlaceholder: "Enter new password",
      showCancelButton: true,
      confirmButtonColor: "#0A8FDA",
      confirmButtonText: "Update Password"
    });
    if (!newPwd || !newPwd.trim()) return;
    try {
      await adminApi.resetSupplierPassword(id, newPwd.trim());
      showSuccess("Supplier password reset successfully");
    } catch (err) {
      showError(err.message || "Failed to reset password");
    }
  };

  const sup = details?.supplier;
  const stats = details?.stats || {
    totalOrders: 0,
    deliveredOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
    productsCount: 0
  };
  const orders = details?.orders || [];

  return (
    <DashboardLayout>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Top Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <button
            type="button"
            className="btn-saas-secondary"
            onClick={() => navigate("/supplier")}
          >
            <FaArrowLeft /> Back to Suppliers
          </button>

          {sup && (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-saas-secondary"
                onClick={handleResetPassword}
              >
                <FaKey /> Reset Password
              </button>
              {sup.status !== "Approved" && (
                <button
                  type="button"
                  className="btn-saas-primary"
                  onClick={() => handleStatusChange("Approved")}
                >
                  <FaCheckCircle /> Approve
                </button>
              )}
              {sup.status !== "Blocked" ? (
                <button
                  type="button"
                  className="btn-saas-danger"
                  onClick={() => handleStatusChange("Blocked")}
                >
                  Block Supplier
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-saas-primary"
                  onClick={() => handleStatusChange("Approved")}
                >
                  Unblock Supplier
                </button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ background: "#fff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "36px", textAlign: "center", color: "var(--text-muted)" }}>
            Loading supplier profile &amp; analytics...
          </div>
        ) : !sup ? (
          <div style={{ background: "#fff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "36px", textAlign: "center", color: "var(--text-muted)" }}>
            Supplier not found.
          </div>
        ) : (
          <>
            {/* Supplier Profile Hero Card */}
            <div style={{
              background: "#FFFFFF",
              border: "1px solid var(--border-color)",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "var(--shadow-sm)",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px"
            }}>
              <div style={{ display: "flex", gap: "18px", alignItems: "flex-start", flexWrap: "wrap" }}>
                <div style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "16px",
                  background: "var(--primary-gradient)",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "26px",
                  fontWeight: 700,
                  flexShrink: 0
                }}>
                  {(sup.name || "S").charAt(0).toUpperCase()}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <h2 style={{ margin: 0, fontSize: "21px", fontWeight: 700 }}>
                      {sup.business || sup.name}
                    </h2>
                    <span className={`supplier-status ${(sup.status || "Approved").toLowerCase()}`}>
                      {sup.status || "Approved"}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 10px", color: "var(--text-secondary)", fontSize: "13.5px" }}>
                    Owner: <strong>{sup.name}</strong> &nbsp;•&nbsp; <FaTint style={{ color: "var(--primary)" }} /> {sup.water || "Both"} Water &nbsp;•&nbsp; <FaStar style={{ color: "#F59E0B" }} /> {sup.rating || "4.8"}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", fontSize: "13px", color: "var(--text-muted)" }}>
                    <span><FaPhoneAlt style={{ color: "var(--primary)", marginRight: "5px" }} />{sup.phone}</span>
                    <span><FaEnvelope style={{ color: "var(--primary)", marginRight: "5px" }} />{sup.email}</span>
                    <span><FaMapMarkerAlt style={{ color: "var(--primary)", marginRight: "5px" }} />{sup.fullAddress}</span>
                    <span><FaCalendarAlt style={{ color: "var(--primary)", marginRight: "5px" }} />Joined: {sup.date || "2026"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Card Order & Revenue Breakdown */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "14px" }}>
              <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "18px", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaShoppingCart style={{ color: "var(--primary)" }} /> Total Orders
                </div>
                <div style={{ fontSize: "26px", fontWeight: 700, marginTop: "6px", color: "var(--text-main)" }}>{stats.totalOrders}</div>
              </div>

              <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "18px", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ fontSize: "12px", color: "var(--success-text)", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaCheckCircle /> Delivered
                </div>
                <div style={{ fontSize: "26px", fontWeight: 700, marginTop: "6px", color: "var(--success-text)" }}>{stats.deliveredOrders}</div>
              </div>

              <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "18px", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ fontSize: "12px", color: "var(--warning-text)", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaClock /> Pending / Active
                </div>
                <div style={{ fontSize: "26px", fontWeight: 700, marginTop: "6px", color: "var(--warning-text)" }}>{stats.pendingOrders}</div>
              </div>

              <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "18px", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ fontSize: "12px", color: "var(--danger-text)", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaTimesCircle /> Cancelled
                </div>
                <div style={{ fontSize: "26px", fontWeight: 700, marginTop: "6px", color: "var(--danger-text)" }}>{stats.cancelledOrders}</div>
              </div>

              <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "18px", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ fontSize: "12px", color: "#6D28D9", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaRupeeSign /> Total Revenue
                </div>
                <div style={{ fontSize: "26px", fontWeight: 700, marginTop: "6px", color: "#6D28D9" }}>₹{stats.totalRevenue}</div>
              </div>
            </div>

            {/* All Orders Table for this Supplier */}
            <div style={{ background: "#FFFFFF", border: "1px solid var(--border-color)", borderRadius: "16px", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ padding: "18px 22px", borderBottom: "1px solid var(--border-color)" }}>
                <h4 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>Supplier Order History ({orders.length})</h4>
                <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "var(--text-muted)" }}>
                  Complete breakdown of every order received by {sup.business || sup.name}
                </p>
              </div>

              <div className="saas-table-scroll">
                <table className="saas-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Mobile</th>
                      <th>Water &amp; Qty</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <TableSkeleton rows={4} cols={7} />
                    ) : orders.length > 0 ? (
                      orders.map((ord) => (
                        <tr key={ord.orderId || ord.id}>
                          <td><strong>#{ord.orderId || ord.id}</strong></td>
                          <td>{ord.userDetails?.name || "Customer"}</td>
                          <td>{ord.userDetails?.mobile || "—"}</td>
                          <td>{ord.quantity || 1} × 20L ({ord.waterType || "Normal"})</td>
                          <td><strong style={{ color: "var(--primary)" }}>₹{ord.totalPrice || 30}</strong></td>
                          <td>{String(ord.paymentMethod || "cod").toUpperCase()}</td>
                          <td>
                            <span className={`supplier-status ${
                              ord.status === "Delivered" ? "approved" : ord.status === "Cancelled" ? "rejected" : "pending"
                            }`}>
                              {ord.status || "Placed"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <TableEmptyState
                        icon={<FaShoppingCart />}
                        title="No orders yet"
                        subtitle="Orders placed with this supplier will appear here."
                      />
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SupplierDetails;

