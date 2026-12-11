
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import {
    ClockAlert,
    Search,
    RotateCcw,
    FileSpreadsheet,
    FileText,
    ClipboardList,
    Inbox,
} from "lucide-react";

import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const dummyPendingOverdueData = [
    {
        TASK_ID: 201,
        TASK_TITLE: "Road Pothole Repair",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Public Works",
        ASSIGNEDDATE: "2026-11-15",
        DUEDATE: "2026-12-05",
        PRIORITY: "Critical",
        STATUSNAME: "In Progress",
        DAYS_REMAINING: 0,
        DAYS_OVERDUE: 6,
    },
    {
        TASK_ID: 202,
        TASK_TITLE: "Water Leakage Complaint Resolution",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-11-20",
        DUEDATE: "2026-12-20",
        PRIORITY: "High",
        STATUSNAME: "In Progress",
        DAYS_REMAINING: 9,
        DAYS_OVERDUE: 0,
    },
    {
        TASK_ID: 203,
        TASK_TITLE: "Street Light Replacement",
        EMP_NAME: "Amit Patel",
        DEPT_NAME: "Electrical",
        ASSIGNEDDATE: "2026-11-22",
        DUEDATE: "2026-12-08",
        PRIORITY: "Medium",
        STATUSNAME: "Assigned",
        DAYS_REMAINING: 0,
        DAYS_OVERDUE: 3,
    },
    {
        TASK_ID: 204,
        TASK_TITLE: "Property Tax Notice Distribution",
        EMP_NAME: "Sneha Iyer",
        DEPT_NAME: "Tax Department",
        ASSIGNEDDATE: "2026-11-25",
        DUEDATE: "2026-12-25",
        PRIORITY: "Low",
        STATUSNAME: "New",
        DAYS_REMAINING: 14,
        DAYS_OVERDUE: 0,
    },
    {
        TASK_ID: 205,
        TASK_TITLE: "Drainage System Inspection",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Sanitation",
        ASSIGNEDDATE: "2026-11-10",
        DUEDATE: "2026-12-01",
        PRIORITY: "High",
        STATUSNAME: "Rework",
        DAYS_REMAINING: 0,
        DAYS_OVERDUE: 10,
    },
    {
        TASK_ID: 206,
        TASK_TITLE: "Public Garden Tree Plantation",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "Garden Department",
        ASSIGNEDDATE: "2026-11-28",
        DUEDATE: "2026-12-18",
        PRIORITY: "Medium",
        STATUSNAME: "In Progress",
        DAYS_REMAINING: 7,
        DAYS_OVERDUE: 0,
    },
    {
        TASK_ID: 207,
        TASK_TITLE: "Building Plan Verification",
        EMP_NAME: "Amit Patel",
        DEPT_NAME: "Town Planning",
        ASSIGNEDDATE: "2026-11-12",
        DUEDATE: "2026-12-03",
        PRIORITY: "Critical",
        STATUSNAME: "Submitted",
        DAYS_REMAINING: 0,
        DAYS_OVERDUE: 8,
    },
    {
        TASK_ID: 208,
        TASK_TITLE: "Water Tank Cleaning",
        EMP_NAME: "Sneha Iyer",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-12-01",
        DUEDATE: "2026-12-30",
        PRIORITY: "Low",
        STATUSNAME: "Assigned",
        DAYS_REMAINING: 19,
        DAYS_OVERDUE: 0,
    },
    {
        TASK_ID: 209,
        TASK_TITLE: "Garbage Collection Vehicle Inspection",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Sanitation",
        ASSIGNEDDATE: "2026-11-18",
        DUEDATE: "2026-12-07",
        PRIORITY: "High",
        STATUSNAME: "In Progress",
        DAYS_REMAINING: 0,
        DAYS_OVERDUE: 4,
    },
    {
        TASK_ID: 210,
        TASK_TITLE: "Municipal Website Content Update",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "IT",
        ASSIGNEDDATE: "2026-12-02",
        DUEDATE: "2026-12-22",
        PRIORITY: "Medium",
        STATUSNAME: "New",
        DAYS_REMAINING: 11,
        DAYS_OVERDUE: 0,
    },
];

const PendingOverdueTaskReport = () => {
    const { user } = useAuth();
    const { showLoader, hideLoader } = useLoader();

    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [records, setRecords] = useState([]);

    const [filters, setFilters] = useState({
        deptId: "",
        empId: "",
        dueStatus: "ALL",
        priority: "",
        fromDueDate: "",
        toDueDate: "",
    });

    const [searched, setSearched] = useState(false);
    const [taskData, setTaskData] = useState(dummyPendingOverdueData);

    // Fetch departments
    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await apiClient.get(
                    "/getDepartmentDropdown"
                );

                if (response.data?.success) {
                    setDepartments(response.data.data || []);
                }
            } catch (error) {
                console.error(error);
                toast.error("Failed to load departments");
            }
        };

        fetchDepartments();
    }, []);

    // Fetch employees based on department
    useEffect(() => {
        const fetchEmployees = async () => {
            if (!filters.deptId) {
                setEmployees([]);
                return;
            }

            try {
                const response = await apiClient.get(
                    "/getEmployeeDropdown",
                    {
                        params: {
                            deptId: filters.deptId,
                            ulbId: user?.ulbId,
                        },
                    }
                );

                if (response.data?.success) {
                    setEmployees(response.data.data || []);
                }
            } catch (error) {
                console.error(error);
                toast.error("Failed to load employees");
            }
        };

        fetchEmployees();
    }, [filters.deptId, user?.ulbId]);

    // Handle filter changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "deptId" ? { empId: "" } : {}),
        }));
    };

    // Date formatting
    const formatDate = (date) => {
        if (!date) return "-";

        const value = String(date).split("T")[0];
        const parts = value.split("-");

        return parts.length === 3
            ? `${parts[2]}/${parts[1]}/${parts[0]}`
            : date;
    };

    // Search pending and overdue tasks
    const handleSearch = async (e) => {
        e.preventDefault();

        // if (!filters.deptId) {
        //     toast.error("Please select a department");
        //     return;
        // }

        // if (
        //     filters.fromDueDate &&
        //     filters.toDueDate &&
        //     filters.fromDueDate > filters.toDueDate
        // ) {
        //     toast.error("From Due Date cannot be greater than To Due Date");
        //     return;
        // }

        // try {
        //     showLoader();
        //     setSearched(true);
        //     setRecords([]);

        //     const payload = {
        //         deptId: filters.deptId,
        //         empId: filters.empId,
        //         dueStatus: filters.dueStatus,
        //         priority: filters.priority,
        //         fromDueDate: filters.fromDueDate,
        //         toDueDate: filters.toDueDate,
        //         userId: user?.userId,
        //         ulbId: user?.ulbId,
        //     };

        //     const response = await apiClient.post(
        //         "/getPendingOverdueTaskReport",
        //         payload
        //     );

        //     if (response.data?.success) {
        //         const data = response.data.data || [];
        //         setRecords(data);

        //         if (!data.length) {
        //             toast.info("No records found");
        //         }
        //     } else {
        //         toast.error(
        //             response.data?.message || "Failed to fetch records"
        //         );
        //     }
        // } catch (error) {
        //     console.error(error);
        //     toast.error("Failed to fetch pending and overdue report");
        // } finally {
        //     hideLoader();
        // }
    };

    // Reset
    const handleReset = () => {
        setFilters({
            deptId: "",
            empId: "",
            dueStatus: "ALL",
            priority: "",
            fromDueDate: "",
            toDueDate: "",
        });

        setEmployees([]);
        setRecords([]);
        setSearched(false);
    };

    // Excel export
    const exportExcel = () => {
        if (!records.length) {
            toast.error("No records available to export");
            return;
        }

        const excelData = records.map((item, index) => ({
            "Sr. No.": index + 1,
            "Task ID": item.TASK_ID || "-",
            "Task Title": item.TASK_TITLE || "-",
            "Assigned To": item.EMP_NAME || "-",
            "Department": item.DEPT_NAME || "-",
            "Assigned Date": formatDate(item.ASSIGNEDDATE),
            "Due Date": formatDate(item.DUEDATE),
            "Priority": item.PRIORITY || "-",
            "Status": item.STATUSNAME || "-",
            "Days Remaining": item.DAYS_REMAINING ?? "-",
            "Days Overdue": item.DAYS_OVERDUE ?? "-",
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Pending Overdue Tasks"
        );

        XLSX.writeFile(
            workbook,
            "Pending_Overdue_Task_Report.xlsx"
        );
    };

    // PDF export
    const exportPDF = () => {
        if (!records.length) {
            toast.error("No records available to export");
            return;
        }

        const doc = new jsPDF("landscape");

        doc.setFontSize(16);
        doc.text("Pending & Overdue Task Report", 14, 15);

        doc.setFontSize(9);
        doc.text(
            `Due Status: ${filters.dueStatus} | From: ${formatDate(filters.fromDueDate)} | To: ${formatDate(filters.toDueDate)}`,
            14,
            23
        );

        const body = records.map((item, index) => [
            index + 1,
            item.TASK_ID || "-",
            item.TASK_TITLE || "-",
            item.EMP_NAME || "-",
            item.DEPT_NAME || "-",
            formatDate(item.ASSIGNEDDATE),
            formatDate(item.DUEDATE),
            item.PRIORITY || "-",
            item.STATUSNAME || "-",
            item.DAYS_REMAINING ?? "-",
            item.DAYS_OVERDUE ?? "-",
        ]);

        autoTable(doc, {
            startY: 29,
            head: [[
                "Sr. No.",
                "Task ID",
                "Task Title",
                "Assigned To",
                "Department",
                "Assigned Date",
                "Due Date",
                "Priority",
                "Status",
                "Days Remaining",
                "Days Overdue",
            ]],
            body,
            theme: "grid",
            styles: {
                fontSize: 7,
                cellPadding: 2.5,
                overflow: "linebreak",
            },
            headStyles: {
                fillColor: [37, 99, 235],
                textColor: 255,
            },
            margin: {
                left: 10,
                right: 10,
            },
        });

        doc.save("Pending_Overdue_Task_Report.pdf");
    };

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

                {/* Page Header */}
                <section className="hero">
                    <div className="hrow">
                        <div className="ttl">
                            <div className="hic">
                                <ClockAlert className="i" size={22} />
                            </div>

                            <div>
                                <div className="crumb">
                                    <a href="/dashboard">Home</a>
                                    {" "}› Task Management › Pending & Overdue Task Report
                                </div>

                                <h1>Pending & Overdue Task Report</h1>

                                <p>
                                    Identify incomplete tasks and monitor overdue assignments.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Filters */}
                <div className="tar-card">

                    <div className="tar-card-header">
                        <div className="tar-heading-icon">
                            <Search size={19} />
                        </div>

                        <div>
                            <h3>Search Pending & Overdue Tasks</h3>
                            <p>Filter tasks using department, employee, due status and priority.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSearch}>
                        <div className="tar-filter-grid">

                            <div className="tar-field">
                                <label htmlFor="deptId">
                                    Department <span>*</span>
                                </label>

                                <select
                                    id="deptId"
                                    name="deptId"
                                    value={filters.deptId}
                                    onChange={handleChange}
                                    className="tar-input"
                                >
                                    <option value="">Select Department</option>

                                    {departments.map((dept) => (
                                        <option
                                            key={dept.DEPTID}
                                            value={dept.DEPTID}
                                        >
                                            {dept.DEPTNAME}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="tar-field">
                                <label htmlFor="empId">Employee</label>

                                <select
                                    id="empId"
                                    name="empId"
                                    value={filters.empId}
                                    onChange={handleChange}
                                    className="tar-input"
                                    disabled={!filters.deptId}
                                >
                                    <option value="">All Employees</option>

                                    {employees.map((emp) => (
                                        <option
                                            key={emp.EMP_ID}
                                            value={emp.EMP_ID}
                                        >
                                            {emp.EMP_NAME}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="tar-field">
                                <label htmlFor="dueStatus">
                                    Due Status <span>*</span>
                                </label>

                                <select
                                    id="dueStatus"
                                    name="dueStatus"
                                    value={filters.dueStatus}
                                    onChange={handleChange}
                                    className="tar-input"
                                >
                                    <option value="ALL">All</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="OVERDUE">Overdue</option>
                                </select>
                            </div>

                            <div className="tar-field">
                                <label htmlFor="priority">Priority</label>

                                <select
                                    id="priority"
                                    name="priority"
                                    value={filters.priority}
                                    onChange={handleChange}
                                    className="tar-input"
                                >
                                    <option value="">All Priorities</option>
                                    <option value="CRITICAL">Critical</option>
                                    <option value="HIGH">High</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="LOW">Low</option>
                                </select>
                            </div>

                            <div className="tar-field">
                                <label htmlFor="fromDueDate">From Due Date</label>

                                <input
                                    type="date"
                                    id="fromDueDate"
                                    name="fromDueDate"
                                    value={filters.fromDueDate}
                                    onChange={handleChange}
                                    max={filters.toDueDate || undefined}
                                    className="tar-input"
                                />
                            </div>

                            <div className="tar-field">
                                <label htmlFor="toDueDate">To Due Date</label>

                                <input
                                    type="date"
                                    id="toDueDate"
                                    name="toDueDate"
                                    value={filters.toDueDate}
                                    onChange={handleChange}
                                    min={filters.fromDueDate || undefined}
                                    className="tar-input"
                                />
                            </div>

                        </div>

                        <div className="tar-form-footer">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="btn g"
                            >
                                <RotateCcw size={16} />
                                Reset
                            </button>

                            <button
                                type="submit"
                                className="btn p"
                            >
                                <Search size={17} />
                                Search Records
                            </button>
                        </div>
                    </form>
                </div>

                {/* Results */}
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
                                <button
                                    type="button"
                                    onClick={exportExcel}
                                    disabled={!records.length}
                                    className="tar-btn tar-btn-excel"
                                >
                                    <FileSpreadsheet size={17} />
                                    Export Excel
                                </button>

                                <button
                                    type="button"
                                    onClick={exportPDF}
                                    disabled={!records.length}
                                    className="tar-btn tar-btn-pdf"
                                >
                                    <FileText size={17} />
                                    Export PDF
                                </button>
                            </div>
                        </div>

                        <div className="tar-record-info">
                            <div>
                                Total Records:
                                <strong>{records.length}</strong>
                            </div>
                        </div>

                        <div className="tar-table-wrapper">
                            <table className="tar-table">
                                <thead>
                                    <tr>
                                        <th>Sr. No.</th>
                                        <th>Task ID</th>
                                        <th>Task Title</th>
                                        <th>Assigned To</th>
                                        <th>Department</th>
                                        <th>Assigned Date</th>
                                        <th>Due Date</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Days Remaining</th>
                                        <th>Days Overdue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.length > 0 ? (
                                        records.map((item, index) => (
                                            <tr key={item.TASKASSIGNMENT_ID || index}>
                                                <td>{index + 1}</td>

                                                <td>
                                                    <span className="tar-task-id">
                                                        {item.TASK_ID || "-"}
                                                    </span>
                                                </td>

                                                <td className="tar-task-title">
                                                    {item.TASK_TITLE || "-"}
                                                </td>

                                                <td>{item.EMP_NAME || "-"}</td>
                                                <td>{item.DEPT_NAME || "-"}</td>
                                                <td>{formatDate(item.ASSIGNEDDATE)}</td>
                                                <td>{formatDate(item.DUEDATE)}</td>

                                                <td>
                                                    <span className={`tar-priority ${(item.PRIORITY || "").toLowerCase()}`}>
                                                        {item.PRIORITY || "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="tar-status">
                                                        {item.STATUSNAME || "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    {item.DAYS_REMAINING ?? "-"}
                                                </td>

                                                <td>
                                                    <span className={
                                                        Number(item.DAYS_OVERDUE) > 0
                                                            ? "tar-overdue"
                                                            : ""
                                                    }>
                                                        {item.DAYS_OVERDUE ?? "-"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="11" className="tar-empty">
                                                <div className="tar-empty-content">
                                                    <Inbox size={35} />
                                                    <strong>No Records Found</strong>
                                                    <span>
                                                        No pending or overdue tasks found for the selected filters.
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="tar-table-footer">
                            Showing {records.length} records
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default PendingOverdueTaskReport;
