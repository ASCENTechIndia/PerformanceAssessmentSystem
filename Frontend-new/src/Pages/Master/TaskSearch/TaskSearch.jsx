import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Eye,
  X,
  AlertCircle,
  Clock,
  CheckCircle2,
  FileText,
  CalendarDays,
  User,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import { useAuth } from "../../../Context/AuthContext";
import apiClient from "../../../../apiClient";
import { Link } from "react-router-dom";

const TaskSearch = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;

  // State for Filters
  const [viewRole, setViewRole] = useState("Commissioner");
  const [deptId, setDeptId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // State for UI & Data
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Dynamic Labels based on View Role
  const employeeLabel = useMemo(() => {
    switch (viewRole) {
      case "Commissioner":
        return "Select HOD";
      case "HOD":
        return "Select Team Leader";
      case "Team Leader":
        return "Select Employee";
      case "Employee":
        return "Select Employee";
      default:
        return "Select Employee";
    }
  }, [viewRole]);

  // Check if Department dropdown should be disabled
  const isDeptDisabled = viewRole !== "Commissioner";

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await apiClient.get("/getDepartmentDropdown");
        if (res?.success && res?.data?.length > 0) {
          setDepartments(
            res.data.map((d) => ({ value: d.DEPT_ID, label: d.DEPT_NAME })),
          );
        } else {
          setDepartments([]);
        }
      } catch (err) {
        setDepartments([]);
      }
    };
    fetchDepartments();
  }, []);

  // Handle Department logic based on logged-in user
  useEffect(() => {
    if (viewRole !== "Commissioner" && user?.deptId) {
      setDeptId(String(user.deptId));
    } else if (viewRole === "Commissioner") {
      setDeptId("");
    }
  }, [viewRole, user]);

  // Fetch employees when Department changes
  useEffect(() => {
    if (!deptId) {
      setEmployees([]);
      return;
    }
    const fetchEmployees = async () => {
      if (!ulbId) {
        alert("UlbId is not set, please logged again");
        return;
      }
      try {
        const res = await apiClient.get(
          `/getEmployeeDropdown?deptId=${deptId}&ulbId=${ulbId}`,
        );
        if (res.success) {
          setEmployees(
            res.data.map((e) => ({ value: e.EMPID, label: e.EMPLOYEE_NAME })),
          );
        }
      } catch (err) {
        setEmployees([]);
      }
    };
    fetchEmployees();
    setEmployeeId(""); // Reset employee selection when dept changes
  }, [deptId, user]);

  // Handle Search
  const handleSearch = async () => {
    if (!fromDate || !toDate) {
      toast.error("Please select a date range");
      return;
    }

    setLoading(true);
    try {
      // Mock Data for demonstration
      const mockTasks = [
        {
          id: "T-101",
          title: "Safety Inspection – Zone A",
          type: "Inspection",
          assignedBy: "Shri Kumar",
          assignedTo: "Ravi Sharma",
          dueDate: "2026-12-15",
          status: "In Progress",
          bgColor: "#E0F2FE",
          foreColor: "#0369A1",
          description:
            "Physical site inspection task with photographic evidence.",
          criteria: "All 24 checklist items verified.",
        },
        {
          id: "T-102",
          title: "Vendor Document Audit",
          type: "Audit",
          assignedBy: "Shri Kumar",
          assignedTo: "Priya Menon",
          dueDate: "2026-12-20",
          status: "Completed",
          bgColor: "#e5f8f0",
          foreColor: "#059669",
          description:
            "Audit the last 6 months of vendor compliance documents.",
          criteria: "Audit report submitted with per-vendor score.",
        },
        {
          id: "T-103",
          title: "Quarterly Budget Review",
          type: "Review",
          assignedBy: "Sneha Iyer",
          assignedTo: "Amit Patel",
          dueDate: "2026-12-10",
          status: "Pending",
          bgColor: "#fff4e0",
          foreColor: "#c2410c",
          description: "Review Q3 budget vs actuals for the IT department.",
          criteria: "Review submitted with variance analysis.",
        },
      ];

      setTasks(mockTasks);
      toast.success(`Found ${mockTasks.length} tasks`);
    } catch (err) {
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Task Search">
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* HERO BANNER */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <Search className="i" />
              </div>
              <div>
                <div className="crumb">
                  <Link to="/dashboard">Home</Link> › Task Management › Task Search
                </div>
                <h1>Task Explorer</h1>
                <p>Search and view tasks across the organizational hierarchy</p>
              </div>
            </div>
          </div>
        </section>

        {/* FILTERS */}
        <div className="card">
          <div className="fh" style={{ fontSize: "17px" }}>
            SEARCH FILTERS
          </div>
          <div
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6"
            style={{ padding: "16px 20px" }}
          >
            {/* View Role */}
            <div style={{ flex: "1 1 200px" }}>
              <label className="lbl">View As Role</label>
              <select
                className="input"
                value={viewRole}
                onChange={(e) => setViewRole(e.target.value)}
              >
                <option value="Commissioner">Commissioner</option>
                <option value="HOD">HOD</option>
                <option value="Team Leader">Team Leader</option>
                <option value="Employee">Employee</option>
              </select>
            </div>

            {/* Department */}
            <div style={{ flex: "1 1 200px" }}>
              <label className="lbl">Department</label>
              <select
                className="input"
                value={deptId}
                onChange={(e) => setDeptId(e.target.value)}
                disabled={isDeptDisabled}
                style={{
                  opacity: isDeptDisabled ? 0.6 : 1,
                  cursor: isDeptDisabled ? "not-allowed" : "pointer",
                }}
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Employee Dropdown */}
            <div style={{ flex: "1 1 200px" }}>
              <label className="lbl">{employeeLabel}</label>
              <select
                className="input"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                disabled={!deptId}
              >
                <option value="">
                  All {employeeLabel.replace("Select ", "")}
                </option>
                {employees.map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>

            {/* From Date */}
            <div style={{ flex: "1 1 150px" }}>
              <label className="lbl">From Date</label>
              <input
                type="date"
                className="input"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            {/* To Date */}
            <div style={{ flex: "1 1 150px" }}>
              <label className="lbl">To Date</label>
              <input
                type="date"
                className="input"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            {/* Search Button */}
            <div className="flex items-end justify-end">
              <button
                className="btn p"
                onClick={handleSearch}
                disabled={loading}
              >
                <Search size={16} /> {loading ? "Searching..." : "Search Tasks"}
              </button>
            </div>
          </div>
        </div>

        {/* RESULTS TABLE */}
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th
                    style={{
                      paddingLeft: "20px",
                      color: "black",
                      fontSize: "13px",
                    }}
                  >
                    Task ID
                  </th>
                  <th style={{ color: "black", fontSize: "13px" }}>
                    Task Title
                  </th>
                  <th style={{ color: "black", fontSize: "13px" }}>
                    Task Type
                  </th>
                  <th style={{ color: "black", fontSize: "13px" }}>
                    Assigned By
                  </th>
                  <th style={{ color: "black", fontSize: "13px" }}>
                    Assigned To
                  </th>
                  <th style={{ color: "black", fontSize: "13px" }}>Due Date</th>
                  <th style={{ color: "black", fontSize: "13px" }}>Status</th>
                  <th
                    style={{
                      textAlign: "right",
                      paddingRight: "20px",
                      color: "black",
                      fontSize: "13px",
                    }}
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="no-rows">
                      No tasks found. Select filters and click Search.
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => (
                    <tr key={task.id}>
                      <td style={{ paddingLeft: "20px" }}>
                        <span className="idb">{task.id}</span>
                      </td>
                      <td>
                        <div className="tt">{task.title}</div>
                      </td>
                      <td>{task.type}</td>
                      <td>{task.assignedBy}</td>
                      <td>{task.assignedTo}</td>
                      <td>
                        {new Date(task.dueDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td>
                        <span
                          className="pill np"
                          style={{
                            backgroundColor: task.bgColor,
                            color: task.foreColor,
                          }}
                        >
                          {task.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", paddingRight: "20px" }}>
                        <button
                          className="ab"
                          onClick={() => setSelectedTask(task)}
                          title="View Full Details"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* VIEW TASK POPUP MODAL */}
      {selectedTask && (
        <div className="ov show">
          <div className="modal" style={{ maxWidth: "600px" }}>
            <div className="mh">
              <button className="x" onClick={() => setSelectedTask(null)}>
                <X size={20} />
              </button>
              <div className="mt" style={{ display: "inline-block" }}>
                <div className="flex gap-2">
                  <div className="hic">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h2>Task Details</h2>
                    <div className="ms">
                      Full overview of Task {selectedTask.id}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="mb"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                padding: "24px",
              }}
            >
              {/* Title & Status */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "16px",
                }}
              >
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    color: "var(--txt)",
                    lineHeight: 1.3,
                  }}
                >
                  {selectedTask.title}
                </h3>
                <span
                  className="pill np"
                  style={{
                    backgroundColor: selectedTask.bgColor,
                    color: selectedTask.foreColor,
                    flexShrink: 0,
                  }}
                >
                  {selectedTask.status}
                </span>
              </div>

              {/* Meta Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    padding: "12px",
                    background: "var(--bg)",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "10.5px",
                      fontWeight: "700",
                      color: "var(--mut)",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    <Tag size={14} /> Task Type
                  </div>
                  <p style={{ fontSize: "13px", fontWeight: "600" }}>
                    {selectedTask.type}
                  </p>
                </div>
                <div
                  style={{
                    padding: "12px",
                    background: "var(--bg)",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "10.5px",
                      fontWeight: "700",
                      color: "var(--mut)",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    <CalendarDays size={14} /> Due Date
                  </div>
                  <p style={{ fontSize: "13px", fontWeight: "600" }}>
                    {new Date(selectedTask.dueDate).toLocaleDateString(
                      "en-IN",
                      { day: "2-digit", month: "short", year: "numeric" },
                    )}
                  </p>
                </div>
                <div
                  style={{
                    padding: "12px",
                    background: "var(--bg)",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "10.5px",
                      fontWeight: "700",
                      color: "var(--mut)",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    <User size={14} /> Assigned To
                  </div>
                  <p style={{ fontSize: "13px", fontWeight: "600" }}>
                    {selectedTask.assignedTo}
                  </p>
                </div>
                <div
                  style={{
                    padding: "12px",
                    background: "var(--bg)",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "10.5px",
                      fontWeight: "700",
                      color: "var(--mut)",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    <User size={14} /> Assigned By
                  </div>
                  <p style={{ fontSize: "13px", fontWeight: "600" }}>
                    {selectedTask.assignedBy}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <FileText size={16} style={{ color: "var(--pri)" }} />
                  <h4 style={{ fontSize: "13px", fontWeight: "700" }}>
                    Description
                  </h4>
                </div>
                <div
                  style={{
                    padding: "16px",
                    background: "var(--card)",
                    border: "1px solid var(--line)",
                    borderRadius: "12px",
                    fontSize: "13px",
                    lineHeight: "1.6",
                    color: "var(--txt)",
                  }}
                >
                  {selectedTask.description}
                </div>
              </div>

              {/* Completion Criteria */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <CheckCircle2 size={16} style={{ color: "var(--ok)" }} />
                  <h4 style={{ fontSize: "13px", fontWeight: "700" }}>
                    Completion Criteria
                  </h4>
                </div>
                <div
                  style={{
                    padding: "16px",
                    background: "var(--card)",
                    border: "1px solid var(--line)",
                    borderRadius: "12px",
                    fontSize: "13px",
                    lineHeight: "1.6",
                    color: "var(--txt)",
                  }}
                >
                  {selectedTask.criteria}
                </div>
              </div>
            </div>

            <div className="mf">
              <div className="acts">
                <button className="btn" onClick={() => setSelectedTask(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default TaskSearch;
