"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";

type ImportLog = {
  _id: string;
  fileName: string;
  importDateTime: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
  status?: "success" | "partial" | "failed";
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function Badge({ status }: { status?: ImportLog["status"] }) {
  const cfg = (() => {
    if (status === "failed") return { bg: "#FEE2E2", fg: "#991B1B", label: "Failed" };
    if (status === "partial") return { bg: "#FEF3C7", fg: "#92400E", label: "Partial" };
    return { bg: "#DCFCE7", fg: "#166534", label: "Success" };
  })();

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        background: cfg.bg,
        color: cfg.fg,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
      title={cfg.label}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: cfg.fg,
          display: "inline-block",
        }}
      />
      {cfg.label}
    </span>
  );
}

export default function ImportLogsPage() {
  const [rows, setRows] = useState<ImportLog[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const limit = 10;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get(`${API_URL}/import/logs`, {
        params: { page, limit },
      });

      setRows(res.data.rows || []);
      setTotal(res.data.total || 0);
    } catch (e: any) {
      setError(e?.message || "Failed to load import logs");
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 60%)",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 26, letterSpacing: "-0.02em" }}>
              Import History
            </h1>
            <p style={{ margin: "6px 0 0", color: "#475569" }}>
              View hourly feed imports, counts, and status.
            </p>
          </div>

          <button
            onClick={load}
            disabled={loading}
            style={{
              border: "1px solid #E2E8F0",
              background: "#0F172A",
              color: "white",
              padding: "10px 14px",
              borderRadius: 10,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 6px 18px rgba(15, 23, 42, 0.12)",
              whiteSpace: "nowrap",
            }}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={cardStyle}>
            <div style={cardLabel}>Total Logs</div>
            <div style={cardValue}>{total}</div>
          </div>
          <div style={cardStyle}>
            <div style={cardLabel}>Current Page</div>
            <div style={cardValue}>
              {page} <span style={{ color: "#64748B", fontSize: 14 }}>/ {totalPages}</span>
            </div>
          </div>
          <div style={cardStyle}>
            <div style={cardLabel}>Page Size</div>
            <div style={cardValue}>{limit}</div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              marginBottom: 12,
              padding: 12,
              borderRadius: 12,
              border: "1px solid #FECACA",
              background: "#FEF2F2",
              color: "#991B1B",
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        {/* Table Card */}
        <div
          style={{
            background: "white",
            border: "1px solid #E2E8F0",
            borderRadius: 14,
            overflow: "hidden",
            boxShadow: "0 10px 25px rgba(2, 6, 23, 0.06)",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid #E2E8F0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 700, color: "#0F172A" }}>Logs</div>
            <div style={{ fontSize: 13, color: "#64748B" }}>
              Showing {rows.length} of {total}
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                <tr>
                  {["Feed URL", "Imported At", "Total", "New", "Updated", "Failed", "Status"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "12px 14px",
                          fontSize: 12,
                          letterSpacing: "0.02em",
                          textTransform: "uppercase",
                          color: "#475569",
                          background: "#F8FAFC",
                          borderBottom: "1px solid #E2E8F0",
                          position: "sticky",
                          top: 0,
                          zIndex: 1,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 18, color: "#64748B" }}>
                      Loading...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 18, color: "#64748B" }}>
                      No import logs yet. Trigger an import from backend and refresh.
                    </td>
                  </tr>
                ) : (
                  rows.map((r, idx) => (
                    <tr
                      key={r._id}
                      style={{
                        background: idx % 2 === 0 ? "#FFFFFF" : "#FCFCFD",
                      }}
                    >
                      <td style={tdStyle}>
                        <div
                          style={{
                            maxWidth: 420,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            fontWeight: 600,
                            color: "#0F172A",
                          }}
                          title={r.fileName}
                        >
                          {r.fileName}
                        </div>
                      </td>

                      <td style={tdStyle}>
                        {new Date(r.importDateTime).toLocaleString()}
                      </td>

                      <td style={tdStyleNum}>{r.totalFetched ?? 0}</td>
                      <td style={tdStyleNum}>{r.newJobs ?? 0}</td>
                      <td style={tdStyleNum}>{r.updatedJobs ?? 0}</td>
                      <td style={tdStyleNum}>{r.failedJobs ?? 0}</td>

                      <td style={tdStyle}>
                        <Badge status={r.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer pagination */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 14px",
              borderTop: "1px solid #E2E8F0",
              background: "#FFFFFF",
            }}
          >
            <div style={{ fontSize: 13, color: "#64748B" }}>
              Page {page} of {totalPages}
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
                style={btnStyle(page <= 1 || loading)}
              >
                Prev
              </button>
              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                style={btnStyle(page >= totalPages || loading)}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        
        
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: "white",
  border: "1px solid #E2E8F0",
  borderRadius: 14,
  padding: 14,
  boxShadow: "0 10px 25px rgba(2, 6, 23, 0.04)",
};

const cardLabel: React.CSSProperties = {
  fontSize: 12,
  color: "#64748B",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontWeight: 700,
};

const cardValue: React.CSSProperties = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 800,
  color: "#0F172A",
};

const tdStyle: React.CSSProperties = {
  padding: "12px 14px",
  borderBottom: "1px solid #F1F5F9",
  fontSize: 14,
  color: "#0F172A",
  verticalAlign: "middle",
};

const tdStyleNum: React.CSSProperties = {
  ...tdStyle,
  fontVariantNumeric: "tabular-nums",
  fontWeight: 700,
};

function btnStyle(disabled: boolean): React.CSSProperties {
  return {
    border: "1px solid #E2E8F0",
    background: disabled ? "#F1F5F9" : "#FFFFFF",
    color: "#0F172A",
    padding: "8px 12px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: disabled ? "not-allowed" : "pointer",
  };
}