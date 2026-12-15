import { useEffect, useState } from "react";
import Layout from "../../../Components/Layout";
import {
  Activity,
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
  "Employee",
  "Previous Status",
  "Current Status",
  "Progress Date",
  "Remarks",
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

const TaskProgressReport = () => {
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
        `/getProgressMonitoringReport?${params.toString()}`,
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
    const value = String(date).split("T")[0];
    const parts = value.split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : date;
  };

  const excelData = records.map((item, index) => ({
    "Sr. No.": item.SRNO ?? index + 1,
    "Task ID": item.TASKID || "-",
    Employee: item.EMPLOYEE || "-",
    "Previous Status": item.PREVIOUS_STATUS || "-",
    "Current Status": item.CURRENT_STATUS || "-",
    "Progress Date": formatDate(item.PROGRESS_DATE),
    Remarks: item.REMARKS || "-",
  }));

  const pdfRows = records.map((item, index) => [
    item.SRNO ?? index + 1,
    item.TASKID || "-",
    item.EMPLOYEE || "-",
    item.PREVIOUS_STATUS || "-",
    item.CURRENT_STATUS || "-",
    formatDate(item.PROGRESS_DATE),
    item.REMARKS || "-",
  ]);

  return (
    <Layout
      title="Task Progress Report"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Task Progress Report",
      }}
    >
      <div className="tar-page">
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <Activity className="i" size={22} />
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Task Management › Task
                  Progress Report
                </div>
                <h1>Task Progress Report</h1>
                <p>
                  Monitor task progress, completion and employee performance.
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
              <h3>Search Task Progress</h3>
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
                  <h3>Task Progress Records</h3>
                  <p>Task progress and completion details</p>
                </div>
              </div>
              <div className="tar-export-actions">
                <ExportExcelButton
                  data={excelData}
                  fileName="Task_Progress_Report.xlsx"
                  sheetName="Task Progress"
                />
                <ExportPDFButton
                  columns={pdfColumns}
                  rows={pdfRows}
                  fileName="Task_Progress_Report.pdf"
                  title="Task Progress Report"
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
                    <th>Employee</th>
                    <th>Previous Status</th>
                    <th>Current Status</th>
                    <th>Progress Date</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length > 0 ? (
                    records.map((item, index) => (
                      <tr key={item.TASKID || index}>
                        <td>{item.SRNO ?? index + 1}</td>
                        <td>
                          <span className="tar-task-id">
                            {item.TASKID || "-"}
                          </span>
                        </td>
                        <td>{item.EMPLOYEE || "-"}</td>
                        <td>
                          <span className="tar-status">
                            {item.PREVIOUS_STATUS || "-"}
                          </span>
                        </td>
                        <td>
                          <span className="tar-status">
                            {item.CURRENT_STATUS || "-"}
                          </span>
                        </td>
                        <td>{formatDate(item.PROGRESS_DATE)}</td>
                        <td className="tar-task-title" title={item.REMARKS}>
                          {item.REMARKS || "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="tar-empty">
                        <div className="tar-empty-content">
                          <Inbox size={35} />
                          <strong>No Records Found</strong>
                          <span>
                            No task progress records found for the selected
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

export default TaskProgressReport;
