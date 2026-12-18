import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/DashboardLayout";
import Table from 'react-bootstrap/Table';
import Modal from 'react-bootstrap/Modal';
import { IoClose } from "react-icons/io5";
import {
  FaSearch,
  FaStore,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaPhoneAlt,
  FaTrash,
  FaPlus,
  FaMapMarkerAlt,
  FaTint,
  FaEye,
  FaShoppingCart,
  FaTimesCircle,
  FaRupeeSign,
  FaKey
} from "react-icons/fa";
import Swal from "sweetalert2";
import "../Pages/CSS/Supplier.css";
import adminApi from "../services/api";
import { showSuccess, showError, showWarning, confirmAction } from "../utils/notify";
import { TableSkeleton, TableEmptyState, TablePagination } from "../Components/AdminTableControls";

const Supplier = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [suppliers, setSuppliers] = useState([]);
  const [totalSuppliers, setTotalSuppliers] = useState(0);
  const [modalShow, setModalShow] = useState(false);
  const [viewModalShow, setViewModalShow] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [supplierDetails, setSupplierDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // New supplier form state
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [waterType, setWaterType] = useState("Both");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchSuppliers = async (qVal = search, pVal = page) => {
    setLoading(true);
    try {
      const res = await adminApi.getSuppliers({ q: qVal, page: pVal, limit: pageSize });
      if (res && Array.isArray(res.data)) {
        setSuppliers(res.data);
        setTotalSuppliers(res.total ?? res.data.length);
      } else if (Array.isArray(res)) {
        setSuppliers(res);
        setTotalSuppliers(res.length);
      }
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchSuppliers(search, page), 200);
    return () => clearTimeout(t);
  }, [search, page]);

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showWarning("Supplier name and contact phone are required");
      return;
    }

    setCreating(true);
    try {
      const newSup = await adminApi.createSupplier({
        name,
        business: business || `${name} Water Supply`,
        phone,
        email: email || `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@jalmitra.com`,
        location: location || "Lucknow",
        waterType,
        password: password.trim() || "password123",
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      });

      setSuppliers(prev => [newSup, ...prev]);
      showSuccess("Supplier registered successfully!");
      setModalShow(false);
      setName("");
      setBusiness("");
      setPhone("");
      setEmail("");
      setLocation("");
      setPassword("");
    } catch (err) {
      showError(err.message || "Failed to create supplier");
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await adminApi.updateSupplierStatus(id, status);
      setSuppliers(prev =>
        prev.map(s => (s.id === id ? { ...s, status } : s))
      );
      showSuccess(`Supplier status changed to ${status}`);
    } catch (err) {
      showError("Failed to update status");
    }
  };

  const handleViewDetails = async (id) => {
    setViewModalShow(true);
    setViewLoading(true);
    setSupplierDetails(null);
    try {
      const details = await adminApi.getSupplierDetails(id);
      setSupplierDetails(details);
    } catch (err) {
      showError(err.message || "Failed to load supplier details");
      setViewModalShow(false);
    } finally {
      setViewLoading(false);
    }
  };

  const handleResetPassword = async (id, supName) => {
    const { value: newPwd } = await Swal.fire({
      title: `Reset Password`,
      text: `Enter new login password for ${supName}`,
      input: 'password',
      inputPlaceholder: 'Enter new password',
      showCancelButton: true,
      confirmButtonColor: '#0A8FDA',
      confirmButtonText: 'Update Password'
    });
    if (!newPwd || !newPwd.trim()) return;
    try {
      await adminApi.resetSupplierPassword(id, newPwd.trim());
      showSuccess(`Password reset for ${supName}`);
    } catch (err) {
      showError(err.message || "Failed to reset password");
    }
  };

  const handleDelete = async (id) => {
    const res = await confirmAction("Delete Supplier?", "Are you sure you want to delete this supplier?", "Yes, delete");
    if (!res.isConfirmed) return;
    try {
      await adminApi.deleteSupplier(id);
      setSuppliers(prev => prev.filter(s => s.id !== id));
      showSuccess("Supplier deleted");
    } catch (err) {
      showError("Failed to delete supplier");
    }
  };

  const approved = suppliers.filter(s => (s.status || "Approved") === "Approved").length;
  const pending = suppliers.filter(s => s.status === "Pending").length;
  const paginatedSuppliers = suppliers;

  return (
    <DashboardLayout>
      <div className="supplier-page">
        {/* Page Heading */}
        <div className="supplier-heading">
          <div>
            <h2>Supplier Management</h2>
            <p>Vetting, approval, status tracking and onboarding of water vendors.</p>
          </div>

          <div>
            <button
              type="button"
              className="supplier-create-btn"
              onClick={() => setModalShow(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                background: '#0a8fda',
                color: 'white',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '13px',
                border: 'none',
                boxShadow: '0 4px 12px rgba(10, 143, 218, 0.2)'
              }}
            >
              <FaPlus /> Onboard New Supplier
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="supplier-stats">
          <div className="supplier-stat-card">
            <div className="supplier-stat-icon total">
              <FaStore />
            </div>
            <div>
              <p>Total Suppliers</p>
              <h3>{suppliers.length}</h3>
            </div>
          </div>

          <div className="supplier-stat-card">
            <div className="supplier-stat-icon approved">
              <FaCheckCircle />
            </div>
            <div>
              <p>Approved & Active</p>
              <h3>{approved}</h3>
            </div>
          </div>

          <div className="supplier-stat-card">
            <div className="supplier-stat-icon pending">
              <FaClock />
            </div>
            <div>
              <p>Pending Approval</p>
              <h3>{pending}</h3>
            </div>
          </div>
        </div>

        {/* Table Panel */}
        <div className="supplier-table-card">
          <div className="supplier-table-heading">
            <div>
              <h3>All Registered Suppliers</h3>
              <p>Manage verification and approval status</p>
            </div>

            <div className="supplier-search">
              <FaSearch />
              <input
                type="text"
                placeholder="Search vendor name, business, area..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          <div className="saas-table-scroll">
            <Table className="saas-table supplier-table" responsive hover>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Business / Service</th>
                  <th>Contact Details</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <TableSkeleton rows={5} cols={6} />
                ) : paginatedSuppliers.length > 0 ? (
                  paginatedSuppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>
                        <div className="supplier-person">
                          <div className="supplier-avatar">
                            {(supplier.name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{supplier.name}</strong>
                            <span style={{ fontSize: '11px', color: '#7a94a8', display: 'block' }}>
                              #{supplier.id} • Joined {supplier.date || '2026'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div>
                          <strong>{supplier.business || supplier.tagline || supplier.name}</strong>
                          <span style={{ fontSize: '11px', color: '#0a8fda', display: 'block' }}>
                            <FaTint /> {supplier.water || 'Chilled & Normal'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="supplier-contact">
                          <span><FaPhoneAlt /> {supplier.phone || supplier.mobile}</span>
                          <span><FaEnvelope /> {supplier.email || 'N/A'}</span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '13px', color: '#526e85' }}>
                          <FaMapMarkerAlt style={{ color: '#0a8fda', marginRight: '4px' }} />
                          {supplier.location || 'Lucknow'}
                        </span>
                      </td>

                      <td>
                        <span className={`supplier-status ${(supplier.status || 'Approved').toLowerCase()}`}>
                          {supplier.status || 'Approved'}
                        </span>
                        {supplier.isAvailable === false && (
                          <span style={{ display: 'block', marginTop: '4px', fontSize: '10.5px', fontWeight: 600, color: '#B91C1C' }}>
                            Paused / Unavailable
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="supplier-actions">
                          <button
                            type="button"
                            className="btn-saas-secondary"
                            style={{ padding: '5px 10px', fontSize: '11.5px' }}
                            onClick={() => navigate(`/supplier/${supplier.id}`)}
                            title="View full supplier details"
                          >
                            <FaEye /> View
                          </button>

                          {supplier.status !== "Approved" && (
                            <button
                              className="supplier-btn approve"
                              onClick={() => updateStatus(supplier.id, "Approved")}
                              title="Approve supplier"
                            >
                              Approve
                            </button>
                          )}

                          {supplier.status !== "Rejected" && (
                            <button
                              className="supplier-btn reject"
                              onClick={() => updateStatus(supplier.id, "Rejected")}
                              title="Reject supplier"
                            >
                              Reject
                            </button>
                          )}

                          {supplier.status !== "Blocked" ? (
                            <button
                              className="supplier-btn block"
                              onClick={() => updateStatus(supplier.id, "Blocked")}
                              title="Block supplier"
                            >
                              Block
                            </button>
                          ) : (
                            <button
                              className="supplier-btn unblock"
                              onClick={() => updateStatus(supplier.id, "Approved")}
                              title="Unblock supplier"
                            >
                              Unblock
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn-saas-secondary"
                            style={{ padding: '5px 9px', fontSize: '11.5px' }}
                            onClick={() => handleResetPassword(supplier.id, supplier.name)}
                            title="Reset supplier password"
                          >
                            <FaKey />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(supplier.id)}
                            style={{
                              background: '#ffebeb',
                              color: '#dc3545',
                              border: 'none',
                              padding: '6px 10px',
                              borderRadius: '7px',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                            title="Delete supplier"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <TableEmptyState
                    icon={<FaStore />}
                    title="No suppliers found"
                    subtitle="No registered water vendors match your search."
                  />
                )}
              </tbody>
            </Table>
          </div>
          <TablePagination
            currentPage={page}
            totalItems={totalSuppliers}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>

        {/* Modal: Onboard New Supplier */}
        <Modal
          show={modalShow}
          onHide={() => setModalShow(false)}
          centered
          backdrop="static"
        >
          <Modal.Header className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0" style={{ fontWeight: '700', color: '#12314d' }}>
              Onboard New Water Supplier
            </h4>
            <button
              type="button"
              className="btn btn-light"
              onClick={() => setModalShow(false)}
            >
              <IoClose size={20} />
            </button>
          </Modal.Header>

          <Modal.Body>
            <form onSubmit={handleCreateSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                  Supplier / Contact Person Name *
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Ramesh Mishra"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                  Business / Agency Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Mishra RO Water Plant"
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                    Water Types
                  </label>
                  <select
                    className="form-control"
                    value={waterType}
                    onChange={(e) => setWaterType(e.target.value)}
                  >
                    <option value="Both">Both (Chilled & Normal)</option>
                    <option value="Normal">Normal RO Water</option>
                    <option value="Cold">Chilled Mineral Water</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="vendor@jalmitra.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                  Location / Operating Area
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Aliganj, Lucknow"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#2c445a', marginBottom: '5px' }}>
                  Login Password *
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Create password for supplier login"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalShow(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ background: '#0a8fda', borderColor: '#0a8fda' }}
                  disabled={creating}
                >
                  {creating ? "Saving..." : "Save Supplier"}
                </button>
              </div>
            </form>
          </Modal.Body>
        </Modal>

        {/* Modal: View Supplier Full Details */}
        <Modal
          show={viewModalShow}
          onHide={() => setViewModalShow(false)}
          size="lg"
          centered
        >
          <Modal.Header className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0" style={{ fontWeight: '700', color: '#0F172A' }}>
              Supplier Full Details &amp; Order Analytics
            </h4>
            <button
              type="button"
              className="btn btn-light"
              onClick={() => setViewModalShow(false)}
            >
              <IoClose size={20} />
            </button>
          </Modal.Header>

          <Modal.Body>
            {viewLoading ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                Loading supplier details &amp; order history...
              </div>
            ) : supplierDetails ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Profile Summary */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '14px',
                  padding: '16px',
                  background: '#F8FAFC',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0'
                }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="supplier-avatar" style={{ width: '48px', height: '48px', fontSize: '18px' }}>
                      {(supplierDetails.supplier.name || 'S').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h5 style={{ margin: 0, fontWeight: '700', color: '#0F172A' }}>
                        {supplierDetails.supplier.business || supplierDetails.supplier.name}
                      </h5>
                      <div style={{ fontSize: '12.5px', color: '#475569' }}>
                        Owner: {supplierDetails.supplier.name} • {supplierDetails.supplier.water || 'Both'} Water
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        <FaPhoneAlt style={{ marginRight: '4px' }} /> {supplierDetails.supplier.phone} &nbsp;|&nbsp;
                        <FaEnvelope style={{ marginRight: '4px' }} /> {supplierDetails.supplier.email}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        <FaMapMarkerAlt style={{ color: '#0A8FDA', marginRight: '4px' }} />
                        {supplierDetails.supplier.fullAddress}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                    <span className={`supplier-status ${(supplierDetails.supplier.status || 'Approved').toLowerCase()}`}>
                      {supplierDetails.supplier.status || 'Approved'}
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                      Joined: {supplierDetails.supplier.date || '2026'}
                    </span>
                  </div>
                </div>

                {/* Order & Revenue Breakdown */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#EFF8FE', border: '1px solid #BAE6FD' }}>
                    <div style={{ fontSize: '11.5px', color: '#0369A1', fontWeight: '600' }}><FaShoppingCart /> Total Orders</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#0F172A' }}>{supplierDetails.stats.totalOrders}</div>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                    <div style={{ fontSize: '11.5px', color: '#047857', fontWeight: '600' }}><FaCheckCircle /> Delivered</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#047857' }}>{supplierDetails.stats.deliveredOrders}</div>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#FFFBEB', border: '1px solid #FDE68A' }}>
                    <div style={{ fontSize: '11.5px', color: '#B45309', fontWeight: '600' }}><FaClock /> Pending</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#B45309' }}>{supplierDetails.stats.pendingOrders}</div>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#FEF2F2', border: '1px solid #FECACA' }}>
                    <div style={{ fontSize: '11.5px', color: '#B91C1C', fontWeight: '600' }}><FaTimesCircle /> Cancelled</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#B91C1C' }}>{supplierDetails.stats.cancelledOrders}</div>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                    <div style={{ fontSize: '11.5px', color: '#6D28D9', fontWeight: '600' }}><FaRupeeSign /> Revenue</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#6D28D9' }}>₹{supplierDetails.stats.totalRevenue}</div>
                  </div>
                </div>

                {/* Recent Orders for this Supplier */}
                <div>
                  <h6 style={{ fontWeight: '600', marginBottom: '10px', color: '#0F172A' }}>
                    Recent Orders ({supplierDetails.orders.length})
                  </h6>
                  {supplierDetails.orders.length > 0 ? (
                    <div style={{ maxHeight: '220px', overflowY: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
                      <table className="saas-table" style={{ fontSize: '12.5px' }}>
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Water &amp; Qty</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {supplierDetails.orders.map((ord) => (
                            <tr key={ord.orderId || ord.id}>
                              <td><strong>#{ord.orderId || ord.id}</strong></td>
                              <td>{ord.userDetails?.name || 'Customer'}</td>
                              <td>{ord.quantity || 1} × {ord.waterType || 'Normal'}</td>
                              <td><strong>₹{ord.totalPrice || 30}</strong></td>
                              <td>
                                <span className={`supplier-status ${
                                  ord.status === 'Delivered' ? 'approved' : ord.status === 'Cancelled' ? 'rejected' : 'pending'
                                }`}>
                                  {ord.status || 'Placed'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ padding: '18px', textAlign: 'center', background: '#F8FAFC', borderRadius: '10px', color: '#64748B', fontSize: '13px' }}>
                      No orders placed with this supplier yet.
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </Modal.Body>
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Supplier;
