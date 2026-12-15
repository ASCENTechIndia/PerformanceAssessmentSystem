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
import { useAlert } from "../../../Context/AlertContext";
import { useLoader } from "../../../Context/LoaderContext";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const TaskSearch = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;

  // State for Filters
  // const [viewRole, setViewRole] = useState("Commissioner");
  // const [deptId, setDeptId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [fromDate, setFromDate] = useState(getTodayDate);
  const [toDate, setToDate] = useState(getTodayDate);

  const { showAlert } = useAlert();

  // State for UI & Data
  // const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const { setLoading } = useLoader();
  const [loading, setLoader] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Dynamic Labels based on View Role
  // const employeeLabel = useMemo(() => {
  //   switch (viewRole) {
  //     case "Commissioner":
  //       return "Select HOD";
  //     case "HOD":
  //       return "Select Team Leader";
  //     case "Team Leader":
  //       return "Select Employee";
  //     case "Employee":
  //       return "Select Employee";
  //     default:
  //       return "Select Employee";
  //   }
  // }, [viewRole]);

  // Check if Department dropdown should be disabled
  // const isDeptDisabled = viewRole !== "Commissioner";

  // useEffect(() => {
  //   const fetchDepartments = async () => {
  //     try {
  //       const res = await apiClient.get("/getDepartmentDropdown");
  //       if (res?.success && res?.data?.length > 0) {
  //         setDepartments(
  //           res.data.map((d) => ({ value: d.DEPT_ID, label: d.DEPT_NAME })),
  //         );
  //       } else {
  //         setDepartments([]);
  //       }
  //     } catch (err) {
  //       setDepartments([]);
  //     }
  //   };
  //   fetchDepartments();
  // }, []);

  // Handle Department logic based on logged-in user
  // useEffect(() => {
  //   if (viewRole !== "Commissioner" && user?.deptId) {
  //     setDeptId(String(user.deptId));
  //   } else if (viewRole === "Commissioner") {
  //     setDeptId("");
  //   }
  // }, [viewRole, user]);

  // Fetch employees when Department changes
  useEffect(() => {
    const fetchEmployees = async () => {
      if (!user?.userId) return;
      console.log(user?.userId);
      try {
        const res = await apiClient.get(
          `/getEmployeeHierarchyDropdown?rootEmpId=${user.userId}`
        );

        if (res?.success && Array.isArray(res.data)) {
          setEmployees(
            res.data.map((emp) => ({
              value: emp.EMP_ID,
              label:
                String(emp.EMP_ID) === String(user.userId)
                  ? "Myself"
                  : emp.EMP_NAME,
            }))
          );
        } else {
          setEmployees([]);
        }
      } catch (err) {
        console.error("Failed to fetch employees:", err);
        setEmployees([]);
      }
    };

    fetchEmployees();
  }, [user?.userId]);

  const getPriorityStyle = (priority) => {
    switch (priority?.toUpperCase()) {
      case "HIGH":
        return { backgroundColor: "#fee2e2", color: "#dc2626" };

      case "MEDIUM":
        return { backgroundColor: "#fef3c7", color: "#b45309" };

      case "LOW":
        return { backgroundColor: "#dcfce7", color: "#15803d" };

      case "CRITICAL":
        return { backgroundColor: "#fce7f3", color: "#be185d" };

      default:
        return { backgroundColor: "#f1f5f9", color: "#475569" };
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return { backgroundColor: "#dcfce7", color: "#15803d" };

      case "in progress":
        return { backgroundColor: "#dbeafe", color: "#1d4ed8" };

      case "assign":
      case "assigned":
        return { backgroundColor: "#e0f2fe", color: "#0369a1" };

      case "pending":
        return { backgroundColor: "#fef3c7", color: "#b45309" };

      case "rework":
        return { backgroundColor: "#fce7f3", color: "#be185d" };

      default:
        return { backgroundColor: "#f1f5f9", color: "#475569" };
    }
  };

  const formatApiDate = (date) => {
    if (!date) return "";

    const [year, month, day] = date.split("-").map(Number);

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    return `${String(day).padStart(2, "0")}-${monthNames[month - 1]}-${year}`;
  };

  // Handle Search
  const handleSearch = async () => {
    if (!employeeId) {
      await showAlert("Please select an employee", "warning");
      return;
    }

    if (!fromDate || !toDate) {
      await showAlert("Please select a date range", "warning");
      return;
    }

    if (fromDate > toDate) {
      await showAlert("From Date cannot be greater than To Date", "warning");
      return;
    }

    setHasSearched(true);
    setLoading(true);
    setLoader(true);

    try {
      const formattedFromDate = formatApiDate(fromDate);
      const formattedToDate = formatApiDate(toDate);

      const res = await apiClient.get(
        `/getTaskSearchDtls?employeeId=${employeeId}&fromDate=${formattedFromDate}&toDate=${formattedToDate}`
      );

      if (res?.success && res.data.length > 0) {
        setTasks(res.data || []);
      } else {
        setTasks([]);
      }
    } catch (err) {
      console.error("Task Search Error:", err);
      setTasks([]);
      await showAlert(err.message || "Failed to fetch tasks", "error");
    } finally {
      setLoader(false);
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
            className="grid grid-cols-1 md:grid-cols-4"
            style={{
              padding: "16px 20px",
              gap: "16px",
              alignItems: "end",
            }}
          >
            {/* Employee */}
            <div>
              <label className="lbl">
                Employee <span style={{ color: "red" }}>*</span>
              </label>
              <select
                className="input"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              >
                <option value="">-- Select Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.value} value={emp.value}>
                    {emp.label}
                  </option>
                ))}
              </select>
            </div>

            {/* From Date */}
            <div>
              <label className="lbl">
                From Date <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="date"
                className="input"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            {/* To Date */}
            <div>
              <label className="lbl">
                To Date <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="date"
                className="input"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            {/* Search Button */}
            <div>
              <button
                className="btn p"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={handleSearch}
                disabled={loading}
              >
                <Search size={16} />
                {loading ? "Searching..." : "Search Tasks"}
              </button>
            </div>
          </div>
        </div>

        {/* RESULTS TABLE */}
        {hasSearched && (
          <div className="card">
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: "20px" }}>Task ID</th>
                    <th>Task Title</th>
                    <th>Department</th>
                    <th>Assigned By</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: 0 }}>
                        <div className="task-empty-state">
                          <div className="task-empty-icon">
                            <Search size={28} />
                          </div>

                          <h3>No Tasks Found</h3>

                          <p>
                            We couldn't find any tasks matching your selected filters.
                          </p>

                          <span>
                            Try selecting a different employee or adjusting the date range.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    tasks.map((task) => (
                      <tr key={task.TASK_ID}>
                        <td style={{ paddingLeft: "20px" }}>
                          <span>{task.TASK_ID}</span>
                        </td>

                        <td>
                          <div className="tt">{task.TASK_TITLE || "-"}</div>
                        </td>

                        <td>{task.DEPT_NAME || "-"}</td>
                        <td>{task.ASSIGNED_BY || "-"}</td>
                        <td>{task.ASSIGNED_TO || "-"}</td>

                        <td>
                          <span
                            className="pill np"
                            style={getPriorityStyle(task.PRIORITY)}
                          >
                            {task.PRIORITY || "-"}
                          </span>
                        </td>

                        <td>
                          <span
                            className="pill np"
                            style={getStatusStyle(task.STATUSNAME)}
                          >
                            {task.STATUSNAME || "-"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
