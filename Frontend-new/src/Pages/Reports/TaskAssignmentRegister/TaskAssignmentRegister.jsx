import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import { ClipboardList, Search, RotateCcw, Inbox } from "lucide-react";
import { useEffect, useState } from "react";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";

import ExportExcelButton from "../../../Components/ExportButton/ExportExcelButton";
import ExportPDFButton from "../../../Components/ExportButton/ExportPDFButton";
import { useAlert } from "../../../Context/AlertContext";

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

// Returns today's date as YYYY-MM-DD (for HTML date input)
const getTodayDate = () => {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// Converts YYYY-MM-DD → D-MMM-YYYY (format expected by API, e.g. 1-Dec-2026)
const formatDateToAPI = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const monthMap = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "May",
    "06": "Jun",
    "07": "Jul",
    "08": "Aug",
    "09": "Sep",
    10: "Oct",
    11: "Nov",
    12: "Dec",
  };
  return `${Number(day)}-${monthMap[month]}-${year}`;
};

const TaskAssignmentRegister = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const { setLoading } = useLoader();
  const { showAlert } = useAlert();

  const [statuses, setStatuses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [searched, setSearched] = useState(false);

  // Default to today's date for both fields
  const [filters, setFilters] = useState({
    fromDate: getTodayDate(),
    toDate: getTodayDate(),
    empId: "",
    status: "",
  });

  // Fetch both dropdowns in parallel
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
  }, [ulbId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!filters.fromDate || !filters.toDate) {
      await showAlert("Please select both From and To dates", "warning");
      return;
    }

    if (filters.fromDate > filters.toDate) {
      await showAlert("From Date cannot be greater than To Date", "warning");
      return;
    }

    if (!ulbId) {
      await showAlert("ULB ID is missing, please login again", "warning");
      return;
    }

    try {
      setLoading(true);
      setSearched(true);
      setRecords([]);

      const params = new URLSearchParams({
        ulbId: String(ulbId),
        fromDate: formatDateToAPI(filters.fromDate),
        toDate: formatDateToAPI(filters.toDate),
      });

      if (filters.empId) params.append("empId", filters.empId);
      if (filters.status) params.append("statusid", filters.status);

      const response = await apiClient.get(
        `/getTaskAssignmentReport?${params.toString()}`,
      );

      if (response.success && Array.isArray(response.data)) {
        setRecords(response.data);
        if (response.data.length === 0) {
          await showAlert("No records found for the selected filters", "warning");
        }
      } else {
        await showAlert(response.message || "Failed to fetch records", "warning");
      }
    } catch (error) {
      console.error("Report fetch error:", error);
      await showAlert(
        error.message || "Something went wrong while fetching records",
        "warning",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const today = getTodayDate();
    setFilters({ fromDate: today, toDate: today, empId: "", status: "" });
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
    "Assigned Date": formatDate(item.INSDT),
    "Due Date": formatDate(item.DUEDATE),
    Status: item.STATUSNAME || "-",
  }));

  const pdfRows = records.map((item, index) => [
    index + 1,
    item.TASK_ID || "-",
    item.TASK_TITLE || "-",
    item.DEPT_NAME || "-",
    item.ASSIGNED_BY || "-",
    item.ASSIGNED_TO || "-",
    item.PRIORITY || "-",
    formatDate(item.INSDT),
    formatDate(item.DUEDATE),
    item.STATUSNAME || "-",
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
                      <tr key={item.ASSIGNMENT_ID || index}>
                        <td>{index + 1}</td>
                        <td>
                          <span className="tar-task-id">
                            {item.TASK_ID || "-"}
                          </span>
                        </td>
                        <td className="tar-task-title">
                          {item.TASK_TITLE || "-"}
                        </td>
                        <td>{item.DEPT_NAME || "-"}</td>
                        <td>{item.ASSIGNED_BY || "-"}</td>
                        <td>{item.ASSIGNED_TO || "-"}</td>
                        <td>
                          <span
                            className={`tar-priority ${item.PRIORITY?.toLowerCase() || ""}`}
                          >
                            {item.PRIORITY || "-"}
                          </span>
                        </td>
                        <td>{formatDate(item.INSDT)}</td>
                        <td>{formatDate(item.DUEDATE)}</td>
                        <td>
                          <span className="tar-status">
                            {item.STATUSNAME || "-"}
                          </span>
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
