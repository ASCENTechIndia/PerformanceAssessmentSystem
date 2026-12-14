import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  LayoutList,
  CheckCircle2,
  CheckSquare,
  Search,
  RotateCcw,
  Plus,
  Pencil,
} from "lucide-react";
import Layout from "../../../Components/Layout";
import StatusConfigFormModal from "./StatusConfigFormModal";
import apiClient from "../../../../apiClient";
import { useAlert } from "../../../Context/AlertContext";

const FrmStatusConfig = () => {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { showAlert } = useAlert();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchStatuses = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/getStatusConfigList");
      if (res?.success && Array.isArray(res.data)) {
        setStatuses(res.data);
      } else {
        setStatuses([]);
      }
    } catch (err) {
      await showAlert(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load statuses",
          "error"
      );
      setStatuses([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on page load
  useEffect(() => {
    fetchStatuses();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return statuses;
    return statuses.filter(
      (s) =>
        String(s.STATUSCODE ?? "")
          .toLowerCase()
          .includes(q) ||
        String(s.STATUSNAME ?? "")
          .toLowerCase()
          .includes(q),
    );
  }, [statuses, search]);

  const stats = useMemo(
    () => ({
      total: statuses.length,
      active: statuses.filter((s) => Number(s.ISACTIVE ?? 0) === 1).length,
      final: statuses.filter((s) => Number(s.FINALSTATUS ?? 0) === 1).length,
    }),
    [statuses],
  );

  const handleAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (s) => {
    setEditing(s);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    setEditing(null);
    fetchStatuses(); // Refresh the list after saving
  };

  return (
    <Layout
      title="Status Config"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Status Config",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* HERO BANNER WITH STATS */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <LayoutList className="i" />
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Master › Status Config
                </div>
                <h1>Status Configuration</h1>
                <p>Manage all task statuses used across the system</p>
              </div>
            </div>
            <div className="hbtn">
              <button className="hb w" onClick={handleAdd}>
                <Plus className="i" />
                Add Status Config
              </button>
            </div>
          </div>

          {/* STAT CARDS (Inside Hero) */}
          <div className="kp c3">
            <div className="k">
              <div className="ki k-ind">
                <LayoutList className="i" />
              </div>
              <div>
                <div className="l">Total Statuses</div>
                <div className="v">{stats.total}</div>
                <div className="n">Across all categories</div>
              </div>
            </div>
            <div className="k">
              <div className="ki k-grn">
                <CheckCircle2 className="i" />
              </div>
              <div>
                <div className="l">Active</div>
                <div className="v">{stats.active}</div>
                <div className="n">Available for use</div>
              </div>
            </div>
            <div className="k">
              <div className="ki k-vio">
                <CheckSquare className="i" />
              </div>
              <div>
                <div className="l">Final Statuses</div>
                <div className="v">{stats.final}</div>
                <div className="n">Marks task as complete</div>
              </div>
            </div>
          </div>
        </section>

        {/* FILTERS */}
        <div className="card">
          <div className="fh">FILTERS</div>
          <div className="fl">
            <div className="iwrap" style={{ flex: 1 }}>
              <Search className="i" />
              <input
                className="input"
                type="text"
                placeholder="Search by code or name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {search && (
              <button
                className="btn g"
                type="button"
                onClick={() => setSearch("")}
              >
                <RotateCcw className="i" /> Clear
              </button>
            )}
            <span
              style={{
                fontSize: "12px",
                color: "var(--mut)",
                marginLeft: "auto",
              }}
            >
              Showing {filtered.length} of {statuses.length}
            </span>
          </div>
        </div>

        {/* TABLE */}
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ paddingLeft: "20px" }}>Preview</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Order</th>
                  <th>Final</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right", paddingRight: "20px" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="no-rows">
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            width: "16px",
                            height: "16px",
                            border: "2px solid var(--priL)",
                            borderTopColor: "var(--pri)",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite",
                          }}
                        />
                        Loading statuses...
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="no-rows">
                      {search
                        ? "No statuses match your search"
                        : "No statuses configured yet"}
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => {
                    const isActive = Number(s.ISACTIVE ?? 0) === 1;
                    const isFinal = Number(s.FINALSTATUS ?? 0) === 1;

                    return (
                      <tr key={s.STATUSID}>
                        <td style={{ paddingLeft: "20px" }}>
                          <span
                            className="pill np"
                            style={{
                              backgroundColor: s.BGCOLOR || "#e2e8f0",
                              color: s.FORECOLOR || "#334155",
                            }}
                          >
                            {s.STATUSNAME || "—"}
                          </span>
                        </td>
                        <td>
                          <span className="code">{s.STATUSCODE || "—"}</span>
                        </td>
                        <td>
                          <div className="tt">
                            {s.STATUSNAME || "—"}
                          </div>
                        </td>
                        <td>{s.DISPLAYORDER ?? "—"}</td>
                        <td>
                          {isFinal ? (
                            <span className="pill ind">Final</span>
                          ) : (
                            <span style={{ color: "var(--mut2)" }}>—</span>
                          )}
                        </td>
                        <td>
                          {isActive ? (
                            <span className="pill grn">Active</span>
                          ) : (
                            <span className="pill gry">Inactive</span>
                          )}
                        </td>
                        <td
                          style={{ textAlign: "right", paddingRight: "20px" }}
                        >
                          <button
                            className="ab"
                            onClick={() => handleEdit(s)}
                            title="Edit Status"
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* POPUP */}
      <StatusConfigFormModal
        open={formOpen}
        editing={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={handleSaved}
      />
    </Layout>
  );
};

export default FrmStatusConfig;
