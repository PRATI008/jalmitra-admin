import React, { useEffect, useState } from "react";
import DashboardLayout from "../Components/DashboardLayout";
import Table from 'react-bootstrap/Table';
import {
  FaSearch,
  FaUsers,
  FaUserCircle,
  FaEnvelope,
  FaPhoneAlt,
  FaUserSlash,
  FaTrash,
  FaMapMarkerAlt,
  FaKey
} from "react-icons/fa";
import Swal from "sweetalert2";
import "../Pages/CSS/Users.css";
import adminApi from "../services/api";
import { showSuccess, showError, confirmAction } from "../utils/notify";
import { TableSkeleton, TableEmptyState, TablePagination } from "../Components/AdminTableControls";

const Users = () => {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const fetchUsers = async (qVal = search, pVal = page) => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ q: qVal, page: pVal, limit: pageSize });
      if (res && Array.isArray(res.data)) {
        setUsers(res.data);
        setTotalUsers(res.total ?? res.data.length);
      } else if (Array.isArray(res)) {
        setUsers(res);
        setTotalUsers(res.length);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchUsers(search, page), 200);
    return () => clearTimeout(t);
  }, [search, page]);

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Blocked" : "Active";
    try {
      await adminApi.updateUserStatus(id, newStatus);
      setUsers(prev =>
        prev.map(u => (u.id === id ? { ...u, status: newStatus } : u))
      );
      showSuccess(`User status updated to ${newStatus}`);
    } catch (err) {
      showError("Failed to update status");
    }
  };

  const handleResetPassword = async (id, userName) => {
    const { value: newPwd } = await Swal.fire({
      title: `Reset Password`,
      text: `Enter new password for ${userName}`,
      input: 'password',
      inputPlaceholder: 'Enter new password',
      showCancelButton: true,
      confirmButtonColor: '#0A8FDA',
      confirmButtonText: 'Update Password'
    });
    if (!newPwd || !newPwd.trim()) return;
    try {
      await adminApi.resetUserPassword(id, newPwd.trim());
      showSuccess(`Password reset for ${userName}`);
    } catch (err) {
      showError(err.message || "Failed to reset password");
    }
  };

  const handleDelete = async (id) => {
    const res = await confirmAction("Delete Customer?", "Are you sure you want to delete this customer?", "Yes, delete");
    if (!res.isConfirmed) return;
    try {
      await adminApi.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      showSuccess("Customer deleted");
    } catch (err) {
      showError("Failed to delete user");
    }
  };

  const activeUsers = users.filter(u => (u.status || "Active") === "Active").length;
  const blockedUsers = users.filter(u => u.status === "Blocked").length;
  const paginatedUsers = users;

  return (
    <DashboardLayout>
      <div className="users-page">
        {/* Top Header */}
        <div className="users-page-heading">
          <div>
            <h2>Customer Management</h2>
            <p>Monitor and manage all registered JalMitra water customers.</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="users-stats">
          <div className="users-stat-card">
            <div className="users-stat-icon total-users-icon">
              <FaUsers />
            </div>
            <div>
              <p>Total Customers</p>
              <h3>{users.length}</h3>
            </div>
          </div>

          <div className="users-stat-card">
            <div className="users-stat-icon active-users-icon">
              <FaUserCircle />
            </div>
            <div>
              <p>Active Customers</p>
              <h3>{activeUsers}</h3>
            </div>
          </div>

          <div className="users-stat-card">
            <div className="users-stat-icon blocked-users-icon">
              <FaUserSlash />
            </div>
            <div>
              <p>Blocked Customers</p>
              <h3>{blockedUsers}</h3>
            </div>
          </div>
        </div>

        {/* Table Panel */}
        <div className="users-table-panel">
          <div className="users-table-toolbar">
            <div>
              <h3>All Customers</h3>
              <p>Search and manage registered water consumers</p>
            </div>

            <div className="users-search">
              <FaSearch />
              <input
                type="text"
                placeholder="Search name, phone, email, city..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          <div className="saas-table-scroll">
            <Table className="saas-table users-table" responsive hover>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact Details</th>
                  <th>Location</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <TableSkeleton rows={5} cols={6} />
                ) : paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="users-name-cell">
                          <div className="users-avatar">
                            {(user.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{user.name}</strong>
                            <span>ID: #{user.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="users-contact-cell">
                          <span><FaPhoneAlt /> {user.mobile}</span>
                          <span><FaEnvelope /> {user.email || 'N/A'}</span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '13px', color: '#526e85' }}>
                          <FaMapMarkerAlt style={{ color: '#0a8fda', marginRight: '4px' }} />
                          {user.location || user.address || 'Lucknow'}
                        </span>
                      </td>

                      <td>{user.joined || 'Recently'}</td>

                      <td>
                        <span
                          className={`users-status ${
                            (user.status || "Active") === "Active"
                              ? "status-active"
                              : "status-blocked"
                          }`}
                        >
                          <span className="users-status-dot"></span>
                          {user.status || "Active"}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className={`users-action-btn ${
                              (user.status || "Active") === "Active"
                                ? "block-user-btn"
                                : "unblock-user-btn"
                            }`}
                            onClick={() => toggleStatus(user.id, user.status || "Active")}
                          >
                            {(user.status || "Active") === "Active" ? "Block" : "Unblock"}
                          </button>
                          <button
                            type="button"
                            className="btn-saas-secondary"
                            style={{ padding: '5px 9px', fontSize: '11.5px' }}
                            onClick={() => handleResetPassword(user.id || user.mobile, user.name)}
                            title="Reset user password"
                          >
                            <FaKey />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(user.id)}
                            style={{
                              background: '#ffebeb',
                              color: '#dc3545',
                              border: 'none',
                              padding: '6px 10px',
                              borderRadius: '8px',
                              fontSize: '12px'
                            }}
                            title="Delete user"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <TableEmptyState
                    icon={<FaUsers />}
                    title="No customers found"
                    subtitle="Try a different name, phone number, or city."
                  />
                )}
              </tbody>
            </Table>
          </div>

          <TablePagination
            currentPage={page}
            totalItems={totalUsers}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Users;
