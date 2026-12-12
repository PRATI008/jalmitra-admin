import React from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export const TableSkeleton = ({ rows = 5, cols = 6 }) => (
  <>
    {Array.from({ length: rows }).map((_, rIdx) => (
      <tr key={rIdx}>
        {Array.from({ length: cols }).map((__, cIdx) => (
          <td key={cIdx}>
            <div
              className="skeleton-bar"
              style={{ width: cIdx === 0 ? "65%" : cIdx === cols - 1 ? "55%" : "82%" }}
            />
          </td>
        ))}
      </tr>
    ))}
  </>
);

export const TableEmptyState = ({ icon, title = "No records found", subtitle = "Try adjusting your search or filter criteria." }) => (
  <tr>
    <td colSpan={10} style={{ padding: 0, border: "none" }}>
      <div className="saas-empty-state">
        <div className="saas-empty-icon">{icon}</div>
        <h4>{title}</h4>
        <p>{subtitle}</p>
      </div>
    </td>
  </tr>
);

export const TablePagination = ({
  currentPage,
  totalItems,
  pageSize = 8,
  onPageChange
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div className="saas-pagination">
      <div className="saas-pagination-info">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of <strong>{totalItems}</strong> records
      </div>

      <div className="saas-pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <FaChevronLeft style={{ fontSize: "10px" }} />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`page-btn ${p === currentPage ? "active" : ""}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          className="page-btn"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <FaChevronRight style={{ fontSize: "10px" }} />
        </button>
      </div>
    </div>
  );
};

