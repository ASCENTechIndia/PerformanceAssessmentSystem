import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import { ClipboardList, Search, RotateCcw, Inbox } from "lucide-react";
import { useEffect, useState } from "react";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";

import ExportExcelButton from "../../../Components/ExportButton/ExportExcelButton";
import ExportPDFButton from "../../../Components/ExportButton/ExportPDFButton";

const dummyRecords = [
  {
    TASK_ID: "TSK-001",
    TASK_TITLE: "Water Pipeline Inspection",
    DEPT_NAME: "Water Supply",
    ASSIGNED_BY: "Rajesh Kulkarni",
    ASSIGNED_TO: "Ravi Sharma",
    PRIORITY: "High",
    ASSIGNED_DATE: "2026-12-01",
    DUE_DATE: "2026-12-10",
    STATUS: "In Progress",
  },
  {
    TASK_ID: "TSK-002",
    TASK_TITLE: "Road Maintenance Survey",
    DEPT_NAME: "Public Works",
    ASSIGNED_BY: "Sneha Iyer",
    ASSIGNED_TO: "Priya Menon",
    PRIORITY: "Medium",
    ASSIGNED_DATE: "2026-12-02",
    DUE_DATE: "2026-12-12",
    STATUS: "Assigned",
  },
  {
    TASK_ID: "TSK-003",
    TASK_TITLE: "Property Tax Data Verification",
    DEPT_NAME: "Accounts",
    ASSIGNED_BY: "Rajesh Kulkarni",
    ASSIGNED_TO: "Amit Patel",
    PRIORITY: "Critical",
    ASSIGNED_DATE: "2026-12-03",
    DUE_DATE: "2026-12-08",
    STATUS: "Completed",
  },
];

const pdfColumns = [
  "Sr. No.",
  "Task ID",
  "Task Title",
  "Department",
  "Assigned By",
  "Assigned To",
  "Priority",
  "Assigned Date",
  "Due Date",
  "Status",
];

const TaskAssignmentRegister = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const { setLoading } = useLoader();

  const [statuses, setStatuses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [searched, setSearched] = useState(false);

  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
    empId: "",
    status: "",
  });

  // 🔴 RENAMED + FIXED: Fetch both dropdowns in parallel
  const fetchDropdowns = async () => {
    if (!ulbId) {
      toast.error("UlbId is missing, please login again");
      return;
    }

    try {
      setLoading(true);

      const results = await Promise.allSettled([
        apiClient.get("/getStatusDropdown"),
        apiClient.get(`/getEmployeeListByUlb?ulbId=${ulbId}`),
      ]);

      // ✅ Statuses
      const statusRes = results[0];
      if (statusRes.status === "fulfilled" && statusRes.value?.success) {
        setStatuses(
          (statusRes.value.data || []).map((s) => ({
            label: s.STATUSNAME,
            value: s.STATUSID,
          })),
        );
      } else {
        console.error("Status fetch failed:", statusRes.reason);
        toast.error("Failed to load statuses");
      }

      // ✅ Employees
      const empRes = results[1];
      if (empRes.status === "fulfilled" && empRes.value?.success) {
        setEmployees(
          (empRes.value.data || []).map((e) => ({
            label: e.EMPLOYEE_NAME,
            value: e.EMPID,
          })),
        );
      } else {
        console.error("Employee fetch failed:", empRes.reason);
        toast.error("Failed to load employees");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load dropdowns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdowns();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();

    // if (!filters.fromDate || !filters.toDate) {
    //   toast.error("Please select both dates");
    //   return;
    // }

    setLoading(true);
    setSearched(true);

    // Simulate API Response — replace with real API later
    setTimeout(() => {
      setRecords(dummyRecords);
      setLoading(false);
    }, 500);
  };

  const handleReset = () => {
    setFilters({ fromDate: "", toDate: "", empId: "", status: "" });
    setRecords([]);
    setSearched(false);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;
    return parsedDate.toLocaleDateString("en-IN");
  };

  const excelData = records.map((item, index) => ({
    "Sr. No.": index + 1,
    "Task ID": item.TASK_ID || "-",
    "Task Title": item.TASK_TITLE || "-",
    Department: item.DEPT_NAME || "-",
    "Assigned By": item.ASSIGNED_BY || "-",
    "Assigned To": item.ASSIGNED_TO || "-",
    Priority: item.PRIORITY || "-",
    "Assigned Date": formatDate(item.ASSIGNED_DATE),
    "Due Date": formatDate(item.DUE_DATE),
    Status: item.STATUS || "-",
  }));

  const pdfRows = records.map((item, index) => [
    index + 1,
    item.TASK_ID || "-",
    item.TASK_TITLE || "-",
    item.DEPT_NAME || "-",
    item.ASSIGNED_BY || "-",
    item.ASSIGNED_TO || "-",
    item.PRIORITY || "-",
    formatDate(item.ASSIGNED_DATE),
    formatDate(item.DUE_DATE),
    item.STATUS || "-",
  ]);

  return (
    <Layout
      title="Task Assignment Register"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Task Assignment Register",
      }}
    >
      <div className="tar-page">
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <ClipboardList className="i" size={22} />
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Task Management › Task
                  Assignment Register
                </div>
                <h1>Task Assignment Register</h1>
                <p>View and export all the tasks that you have assigned.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="tar-card">
          <div className="tar-card-header">
            <div className="tar-heading-icon">
              <Search size={19} />
            </div>
            <div>
              <h3>Search Task Assignments</h3>
              <p>Filter records using dates, employee and status.</p>
            </div>
          </div>

          <form onSubmit={handleSearch}>
            <div className="tar-filter-grid">
              <div className="tar-field">
                <label>
                  From Date <span>*</span>
                </label>
                <input
                  type="date"
                  name="fromDate"
                  value={filters.fromDate}
                  onChange={handleChange}
                  max={filters.toDate || undefined}
                  className="tar-input"
                />
              </div>

              <div className="tar-field">
                <label>
                  To Date <span>*</span>
                </label>
                <input
                  type="date"
                  name="toDate"
                  value={filters.toDate}
                  onChange={handleChange}
                  min={filters.fromDate || undefined}
                  className="tar-input"
                />
              </div>

              <div className="tar-field">
                <label>Employee</label>
                <select
                  name="empId"
                  value={filters.empId}
                  onChange={handleChange}
                  className="tar-input"
                >
                  <option value="">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp.value} value={emp.value}>
                      {emp.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tar-field">
                <label>Task Status</label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleChange}
                  className="tar-input"
                >
                  <option value="">All Statuses</option>
                  {statuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="tar-form-footer">
              <button type="button" onClick={handleReset} className="btn g">
                <RotateCcw size={16} /> Reset
              </button>
              <button type="submit" className="btn p">
                <Search size={17} /> Search Records
              </button>
            </div>
          </form>
        </div>

        {searched && (
          <div className="tar-card tar-results-card">
            <div className="tar-card-header tar-results-header">
              <div className="tar-results-title">
                <div className="tar-heading-icon">
                  <ClipboardList size={19} />
                </div>
                <div>
                  <h3>Task Assignment Records</h3>
                  <p>Records matching your selected filters</p>
                </div>
              </div>
              <div className="tar-export-actions">
                {/* 🔴 FIXED: fileName was copy-pasted from Progress report */}
                <ExportExcelButton
                  data={excelData}
                  fileName="Task_Assignment_Register.xlsx"
                  sheetName="Assignment Register"
                />
                <ExportPDFButton
                  columns={pdfColumns}
                  rows={pdfRows}
                  fileName="Task_Assignment_Register.pdf"
                  title="Task Assignment Register"
                  subtitle={`From: ${formatDate(filters.fromDate)}  To: ${formatDate(filters.toDate)}`}
                />
              </div>
            </div>

            <div className="tar-record-info">
              <div>
                Total Records: <strong>{records.length}</strong>
              </div>
              <div className="tar-filter-summary">
                <span>From: {formatDate(filters.fromDate)}</span>
                <span>To: {formatDate(filters.toDate)}</span>
              </div>
            </div>

            <div className="tar-table-wrapper">
              <table className="tar-table">
                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Task ID</th>
                    <th>Task Title</th>
                    <th>Department</th>
                    <th>Assigned By</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Assigned Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length > 0 ? (
                    records.map((item, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>
                          <span className="tar-task-id">{item.TASK_ID}</span>
                        </td>
                        <td className="tar-task-title">{item.TASK_TITLE}</td>
                        <td>{item.DEPT_NAME}</td>
                        <td>{item.ASSIGNED_BY}</td>
                        <td>{item.ASSIGNED_TO}</td>
                        <td>
                          <span
                            className={`tar-priority ${item.PRIORITY?.toLowerCase()}`}
                          >
                            {item.PRIORITY}
                          </span>
                        </td>
                        <td>{formatDate(item.ASSIGNED_DATE)}</td>
                        <td>{formatDate(item.DUE_DATE)}</td>
                        <td>
                          <span className="tar-status">{item.STATUS}</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="tar-empty">
                        <div className="tar-empty-content">
                          <Inbox size={35} />
                          <strong>No Records Found</strong>
                          <span>
                            No task assignments were found for the selected
                            filters.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TaskAssignmentRegister;
