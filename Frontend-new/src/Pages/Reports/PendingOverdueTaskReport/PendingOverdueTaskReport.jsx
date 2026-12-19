import { useEffect, useState } from "react";
import Layout from "../../../Components/Layout";
import {
  ClockAlert,
  Search,
  RotateCcw,
  ClipboardList,
  Inbox,
} from "lucide-react";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import { useAlert } from "../../../Context/AlertContext";

import ExportExcelButton from "../../../Components/ExportButton/ExportExcelButton";
import ExportPDFButton from "../../../Components/ExportButton/ExportPDFButton";

const pdfColumns = [
  "Sr. No.",
  "Task ID",
  "Task Title",
  "Department",
  "Assigned To",
  "Due Date",
  "Days Pending",
  "Priority",
];

// Today's date as YYYY-MM-DD (for HTML date input)
const getTodayDate = () => {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// YYYY-MM-DD → D-MMM-YYYY (API format, e.g. 1-Dec-2026)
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

const PendingOverdueTaskReport = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const { setLoading } = useLoader();
  const { showAlert } = useAlert();

  const [statuses, setStatuses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [searched, setSearched] = useState(false);

  // Default to today's date
  const [filters, setFilters] = useState({
    fromDate: getTodayDate(),
    toDate: getTodayDate(),
    empId: "",
    status: "",
  });

  // Fetch both dropdowns in parallel
  const fetchDropdowns = async () => {
    if (!ulbId) {
      await showAlert("ULB ID is missing, please login again", "error");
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
        await showAlert("Failed to load statuses", "error");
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
        await showAlert("Failed to load employees", "error");
      }
    } catch (error) {
      console.error(error);
      await showAlert("Failed to load dropdowns", "error");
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
      await showAlert("ULB ID is missing, please login again", "error");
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
        `/getPendingTaskReport?${params.toString()}`,
      );

      if (response.success && Array.isArray(response.data)) {
        setRecords(response.data);
        if (response.data.length === 0) {
          await showAlert("No records found for the selected filters", "info");
        }
      } else {
        await showAlert(response.message || "Failed to fetch records", "error");
      }
    } catch (error) {
      console.error("Report fetch error:", error);
      await showAlert(
        error.message || "Something went wrong while fetching records",
        "error",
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


  const getDaysPending = (dueDate) => {
    if (!dueDate) return { value: 0, isOverdue: false };
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return { value: diffDays, isOverdue: true }; // Overdue
    } else {
      return { value: Math.abs(diffDays), isOverdue: false }; // Days remaining
    }
  };

  const excelData = records.map((item, index) => {
    const { value, isOverdue } = getDaysPending(item.DUEDATE);
    return {
      "Sr. No.": index + 1,
      "Task ID": item.TASK_ID || "-",
      "Task Title": item.TASK_TITLE || "-",
      Department: item.DEPT_NAME || "-",
      "Assigned To": item.ASSIGNED_TO || "-",
      "Due Date": formatDate(item.DUEDATE),
      "Days Pending": isOverdue
        ? `${value} Days Overdue`
        : `${value} Days Left`,
      Priority: item.PRIORITY || "-",
    };
  });

  const pdfRows = records.map((item, index) => {
    const { value, isOverdue } = getDaysPending(item.DUEDATE);
    return [
      index + 1,
      item.TASK_ID || "-",
      item.TASK_TITLE || "-",
      item.DEPT_NAME || "-",
      item.ASSIGNED_TO || "-",
      formatDate(item.DUEDATE),
      isOverdue ? `${value} Days Overdue` : `${value} Days Left`,
      item.PRIORITY || "-",
    ];
  });

  return (
    <Layout
      title="Pending & Overdue Task Report"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Pending & Overdue Task Report",
      }}
    >
      <div className="tar-page">
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <ClockAlert className="i" size={22} />
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Task Management › Pending &
                  Overdue Task Report
                </div>
                <h1>Pending & Overdue Task Report</h1>
                <p>
                  Identify incomplete tasks and monitor overdue assignments.
                </p>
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
              <h3>Search Pending & Overdue Tasks</h3>
              <p>Filter tasks using date range, employee and status.</p>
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
                  <h3>Pending & Overdue Records</h3>
                  <p>Incomplete task assignment details</p>
                </div>
              </div>
              <div className="tar-export-actions">
                <ExportExcelButton
                  data={excelData}
                  fileName="Pending_Overdue_Task_Report.xlsx"
                  sheetName="Pending Overdue"
                />
                <ExportPDFButton
                  columns={pdfColumns}
                  rows={pdfRows}
                  fileName="Pending_Overdue_Task_Report.pdf"
                  title="Pending & Overdue Task Report"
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
                    <th>Assigned To</th>
                    <th>Due Date</th>
                    <th>Days Pending</th>
                    <th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length > 0 ? (
                    records.map((item, index) => {
                      const { value, isOverdue } = getDaysPending(item.DUEDATE);

                      return (
                        <tr key={item.TASK_ID || index}>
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
                          <td>{item.ASSIGNED_TO || "-"}</td>
                          <td>{formatDate(item.DUEDATE)}</td>
                          <td>
                            <span
                              className={
                                isOverdue ? "tar-overdue" : "tar-pending"
                              }
                            >
                              {isOverdue
                                ? `${value}d overdue`
                                : `${value}d left`}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`tar-priority ${item.PRIORITY?.toLowerCase() || ""}`}
                            >
                              {item.PRIORITY || "-"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className="tar-empty">
                        <div className="tar-empty-content">
                          <Inbox size={35} />
                          <strong>No Records Found</strong>
                          <span>
                            No pending or overdue tasks found for the selected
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

export default PendingOverdueTaskReport;
