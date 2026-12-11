
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import {
    Activity,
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

const dummyTaskProgressData = [
    {
        TASK_ID: 101,
        TASK_TITLE: "Water Pipeline Inspection",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-11-01",
        DUEDATE: "2026-11-15",
        PROGRESS: 100,
        PRIORITY: "High",
        STATUSNAME: "Completed",
        COMPLETEDDATE: "2026-11-12",
    },
    {
        TASK_ID: 102,
        TASK_TITLE: "Road Damage Assessment",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "Public Works",
        ASSIGNEDDATE: "2026-11-03",
        DUEDATE: "2026-11-18",
        PROGRESS: 75,
        PRIORITY: "Critical",
        STATUSNAME: "In Progress",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 103,
        TASK_TITLE: "Street Light Maintenance",
        EMP_NAME: "Amit Patel",
        DEPT_NAME: "Electrical",
        ASSIGNEDDATE: "2026-11-05",
        DUEDATE: "2026-11-20",
        PROGRESS: 50,
        PRIORITY: "Medium",
        STATUSNAME: "In Progress",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 104,
        TASK_TITLE: "Property Tax Record Verification",
        EMP_NAME: "Sneha Iyer",
        DEPT_NAME: "Tax Department",
        ASSIGNEDDATE: "2026-11-07",
        DUEDATE: "2026-11-22",
        PROGRESS: 25,
        PRIORITY: "High",
        STATUSNAME: "Assigned",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 105,
        TASK_TITLE: "Drainage Cleaning Inspection",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Sanitation",
        ASSIGNEDDATE: "2026-11-08",
        DUEDATE: "2026-11-25",
        PROGRESS: 60,
        PRIORITY: "Medium",
        STATUSNAME: "In Progress",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 106,
        TASK_TITLE: "Public Garden Maintenance",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "Garden Department",
        ASSIGNEDDATE: "2026-11-10",
        DUEDATE: "2026-11-28",
        PROGRESS: 100,
        PRIORITY: "Low",
        STATUSNAME: "Completed",
        COMPLETEDDATE: "2026-11-24",
    },
    {
        TASK_ID: 107,
        TASK_TITLE: "Building Permission Document Review",
        EMP_NAME: "Amit Patel",
        DEPT_NAME: "Town Planning",
        ASSIGNEDDATE: "2026-11-12",
        DUEDATE: "2026-11-30",
        PROGRESS: 40,
        PRIORITY: "High",
        STATUSNAME: "Rework",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 108,
        TASK_TITLE: "Water Quality Testing",
        EMP_NAME: "Sneha Iyer",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-11-15",
        DUEDATE: "2026-12-05",
        PROGRESS: 90,
        PRIORITY: "Critical",
        STATUSNAME: "Submitted",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 109,
        TASK_TITLE: "Garbage Collection Route Audit",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Sanitation",
        ASSIGNEDDATE: "2026-11-18",
        DUEDATE: "2026-12-02",
        PROGRESS: 10,
        PRIORITY: "Medium",
        STATUSNAME: "New",
        COMPLETEDDATE: null,
    },
    {
        TASK_ID: 110,
        TASK_TITLE: "Municipal Office Network Upgrade",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "IT",
        ASSIGNEDDATE: "2026-11-20",
        DUEDATE: "2026-12-10",
        PROGRESS: 80,
        PRIORITY: "High",
        STATUSNAME: "In Progress",
        COMPLETEDDATE: null,
    },
];


const TaskProgressReport = () => {
    const { user } = useAuth();
    const { showLoader, hideLoader } = useLoader();

    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [records, setRecords] = useState([]);

    const [filters, setFilters] = useState({
        deptId: "",
        empId: "",
        fromDate: "",
        toDate: "",
        status: "",
    });

    const [searched, setSearched] = useState(false);
    const [taskData, setTaskData] = useState(dummyTaskProgressData);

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

    // Handle input changes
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

    // Search task progress records
    const handleSearch = async (e) => {
        e.preventDefault();

        // if (!filters.deptId) {
        //     toast.error("Please select a department");
        //     return;
        // }

        // if (!filters.fromDate || !filters.toDate) {
        //     toast.error("Please select both dates");
        //     return;
        // }

        // if (filters.fromDate > filters.toDate) {
        //     toast.error("From Date cannot be greater than To Date");
        //     return;
        // }

        // try {
        //     showLoader();
        //     setSearched(true);
        //     setRecords([]);

        //     const payload = {
        //         deptId: filters.deptId,
        //         empId: filters.empId,
        //         fromDate: filters.fromDate,
        //         toDate: filters.toDate,
        //         status: filters.status,
        //         userId: user?.userId,
        //         ulbId: user?.ulbId,
        //     };

        //     const response = await apiClient.post(
        //         "/getTaskProgressReport",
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
        //     toast.error("Failed to fetch task progress report");
        // } finally {
        //     hideLoader();
        // }
    };

    // Reset filters
    const handleReset = () => {
        setFilters({
            deptId: "",
            empId: "",
            fromDate: "",
            toDate: "",
            status: "",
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
            "Progress": `${item.PROGRESS ?? 0}%`,
            "Priority": item.PRIORITY || "-",
            "Status": item.STATUSNAME || "-",
            "Completed Date": formatDate(item.COMPLETEDDATE),
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Task Progress"
        );

        XLSX.writeFile(workbook, "Task_Progress_Report.xlsx");
    };

    // PDF export
    const exportPDF = () => {
        if (!records.length) {
            toast.error("No records available to export");
            return;
        }

        const doc = new jsPDF("landscape");

        doc.setFontSize(16);
        doc.text("Task Progress Report", 14, 15);

        doc.setFontSize(9);
        doc.text(
            `From: ${formatDate(filters.fromDate)}  To: ${formatDate(filters.toDate)}`,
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
            `${item.PROGRESS ?? 0}%`,
            item.PRIORITY || "-",
            item.STATUSNAME || "-",
            formatDate(item.COMPLETEDDATE),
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
                "Progress",
                "Priority",
                "Status",
                "Completed Date",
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

        doc.save("Task_Progress_Report.pdf");
    };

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

                {/* Page Header */}
                <section className="hero">
                    <div className="hrow">
                        <div className="ttl">
                            <div className="hic">
                                <Activity className="i" size={22} />
                            </div>

                            <div>
                                <div className="crumb">
                                    <a href="/dashboard">Home</a>
                                    {" "}› Task Management › Task Progress Report
                                </div>

                                <h1>Task Progress Report</h1>

                                <p>
                                    Monitor task progress, completion and employee performance.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Search Filters */}
                <div className="tar-card">

                    <div className="tar-card-header">
                        <div className="tar-heading-icon">
                            <Search size={19} />
                        </div>

                        <div>
                            <h3>Search Task Progress</h3>
                            <p>Filter records using department, employee and date range.</p>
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
                                <label htmlFor="fromDate">
                                    From Date <span>*</span>
                                </label>

                                <input
                                    type="date"
                                    id="fromDate"
                                    name="fromDate"
                                    value={filters.fromDate}
                                    onChange={handleChange}
                                    max={filters.toDate || undefined}
                                    className="tar-input"
                                />
                            </div>

                            <div className="tar-field">
                                <label htmlFor="toDate">
                                    To Date <span>*</span>
                                </label>

                                <input
                                    type="date"
                                    id="toDate"
                                    name="toDate"
                                    value={filters.toDate}
                                    onChange={handleChange}
                                    min={filters.fromDate || undefined}
                                    className="tar-input"
                                />
                            </div>

                            <div className="tar-field">
                                <label htmlFor="status">Task Status</label>

                                <select
                                    id="status"
                                    name="status"
                                    value={filters.status}
                                    onChange={handleChange}
                                    className="tar-input"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="NEW">New</option>
                                    <option value="ASSIGNED">Assigned</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="REWORK">Rework</option>
                                    <option value="SUBMITTED">Submitted</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>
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
                                    <h3>Task Progress Records</h3>
                                    <p>Task progress and completion details</p>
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
                                        <th>Progress</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Completed Date</th>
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
                                                    <span className="tar-progress">
                                                        {item.PROGRESS ?? 0}%
                                                    </span>
                                                </td>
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
                                                <td>{formatDate(item.COMPLETEDDATE)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="11" className="tar-empty">
                                                <div className="tar-empty-content">
                                                    <Inbox size={35} />
                                                    <strong>No Records Found</strong>
                                                    <span>
                                                        No task progress records found for the selected filters.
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

export default TaskProgressReport;
