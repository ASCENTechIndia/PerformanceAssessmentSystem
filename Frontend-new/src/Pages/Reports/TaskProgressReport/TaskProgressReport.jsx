import { useEffect, useState } from "react";
import { toast } from "sonner";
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

import ExportExcelButton from "../../../Components/ExportButton/ExportExcelButton";
import ExportPDFButton from "../../../Components/ExportButton/ExportPDFButton";

const dummyTaskProgressData = [
  {
    TASK_ID: "TSK-001",
    EMP_NAME: "Ravi Sharma",
    PREVIOUS_STATUS: "New",
    CURRENT_STATUS: "In Progress",
    PROGRESS_DATE: "2026-12-02",
    REMARKS: "Started the water pipeline inspection.",
  },
  {
    TASK_ID: "TSK-002",
    EMP_NAME: "Priya Menon",
    PREVIOUS_STATUS: "In Progress",
    CURRENT_STATUS: "Submitted",
    PROGRESS_DATE: "2026-12-05",
    REMARKS: "Survey completed, submitted for review.",
  },
  {
    TASK_ID: "TSK-003",
    EMP_NAME: "Amit Patel",
    PREVIOUS_STATUS: "Submitted",
    CURRENT_STATUS: "Completed",
    PROGRESS_DATE: "2026-12-07",
    REMARKS: "Approved by HOD. Task closed.",
  },
];

const pdfColumns = [
  "Sr. No.",
  "Task ID",
  "Employee",
  "Previous Status",
  "Current Status",
  "Progress Date",
  "Remarks",
];

const TaskProgressReport = () => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const { setLoading } = useLoader();

  const [statuses, setStatuses] = useState([]);
  const [employees, setEmployees] = useState([]); // 🔴 NEW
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
            value: s.STATUSNAME,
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
      setRecords(dummyTaskProgressData);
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
    const value = String(date).split("T")[0];
    const parts = value.split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : date;
  };

  const excelData = records.map((item, index) => ({
    "Sr. No.": index + 1,
    "Task ID": item.TASK_ID || "-",
    Employee: item.EMP_NAME || "-",
    "Previous Status": item.PREVIOUS_STATUS || "-",
    "Current Status": item.CURRENT_STATUS || "-",
    "Progress Date": formatDate(item.PROGRESS_DATE),
    Remarks: item.REMARKS || "-",
  }));

  const pdfRows = records.map((item, index) => [
    index + 1,
    item.TASK_ID || "-",
    item.EMP_NAME || "-",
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
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>
                          <span className="tar-task-id">
                            {item.TASK_ID || "-"}
                          </span>
                        </td>
                        <td>{item.EMP_NAME || "-"}</td>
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
