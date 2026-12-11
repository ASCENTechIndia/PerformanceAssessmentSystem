import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Search, Plus, Users, UserCheck, UserX, Network } from "lucide-react";
import Layout from "../../../Components/Layout";
import apiClient from "../../../../apiClient";

const EmployeeMappingList = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Fetch data on load
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get("/getEmployeeMappingList");
        if (res?.success && Array.isArray(res.data)) {
          setEmployees(res.data);
        } else {
          setEmployees([]);
        }
      } catch (err) {
        toast.error(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load employees",
        );
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  // Filter logic
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        String(e.EMP_NAME ?? "")
          .toLowerCase()
          .includes(q) ||
        String(e.EMP_ID ?? "")
          .toLowerCase()
          .includes(q) ||
        String(e.DEPT_NAME ?? "")
          .toLowerCase()
          .includes(q),
    );
  }, [employees, search]);

  // Stats logic
  const stats = useMemo(() => {
    return {
      total: employees.length,
      active: employees.filter(
        (e) => String(e.ISACTIVE) === "Y" || Number(e.ISACTIVE) === 1,
      ).length,
      inactive: employees.filter(
        (e) => String(e.ISACTIVE) === "N" || Number(e.ISACTIVE) === 0,
      ).length,
    };
  }, [employees]);

  return (
    <Layout
      title="Employee Hierarchy Mapping"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Employee Hierarchy Mapping",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* HERO BANNER WITH STATS */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <Network className="i" />
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Master › Hierarchy Mapping
                </div>
                <h1>Employee Hierarchy</h1>
                <p>View and manage employee reporting structures.</p>
              </div>
            </div>
            <div className="hbtn">
              <button
                type="button"
                onClick={() => navigate("/master/Employee-mapping-form")}
                className="hb w"
              >
                <Plus className="i" />
                Add Employee Mapping
              </button>
            </div>
          </div>

          {/* STAT CARDS */}
          <div className="kp c3">
            <div className="k">
              <div className="ki k-ind">
                <Users className="i" />
              </div>
              <div>
                <div className="l">Total Employees</div>
                <div className="v">{stats.total}</div>
                <div className="n">In the hierarchy</div>
              </div>
            </div>
            <div className="k">
              <div className="ki k-grn">
                <UserCheck className="i" />
              </div>
              <div>
                <div className="l">Active</div>
                <div className="v">{stats.active}</div>
                <div className="n">Currently working</div>
              </div>
            </div>
            <div className="k">
              <div className="ki k-gry">
                <UserX className="i" />
              </div>
              <div>
                <div className="l">Inactive</div>
                <div className="v">{stats.inactive}</div>
                <div className="n">Not in service</div>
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
                type="text"
                placeholder="Search by Employee Name, ID, or Department…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input"
              />
            </div>
            <span
              style={{
                fontSize: "12px",
                color: "var(--mut)",
                marginLeft: "auto",
              }}
            >
              Showing {filtered.length} of {employees.length}
            </span>
          </div>
        </div>

        {/* TABLE */}
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ paddingLeft: "20px" }}>Employee</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Reporting To</th>
                  <th style={{ paddingRight: "20px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="no-rows">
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
                        Loading employee mappings...
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="no-rows">
                      No records found. Try adjusting your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((emp) => {
                    const isActive =
                      String(emp.ISACTIVE) === "Y" ||
                      Number(emp.ISACTIVE) === 1;

                    return (
                      <tr key={emp.EMP_ID}>
                        <td style={{ paddingLeft: "20px" }}>
                          <div className="tt">
                            <span style={{
                              display: "block"
                            }}>{emp.EMP_NAME}</span>
                            <small
                              className="code"
                              style={{
                                display: "inline-block",
                                marginTop: "4px",
                              }}
                            >
                              {emp.EMP_ID}
                            </small>
                          </div>
                        </td>
                        <td>{emp.DEPT_NAME || "—"}</td>
                        <td>{emp.DESI_NAME || "—"}</td>
                        <td>
                          {emp.REPORTING_NAME ? (
                            <div className="tt">
                              <span style={{
                                display: "block"
                              }}>{emp.REPORTING_NAME}</span>
                              <small
                                className="code"
                                style={{
                                  display: "inline-block",
                                  marginTop: "4px",
                                }}
                              >
                                {emp.REPORTINGTO}
                              </small>
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "11px",
                                color: "var(--mut2)",
                                fontStyle: "italic",
                              }}
                            >
                              Top Level
                            </span>
                          )}
                        </td>
                        <td style={{ paddingRight: "20px" }}>
                          {isActive ? (
                            <span className="pill grn">Active</span>
                          ) : (
                            <span className="pill gry">Inactive</span>
                          )}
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
    </Layout>
  );
};

export default EmployeeMappingList;
