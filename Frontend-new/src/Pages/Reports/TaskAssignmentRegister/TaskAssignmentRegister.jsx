
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import {
    ClipboardList,
    Search,
    FileSpreadsheet,
    FileText,
    RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const dummyRecords = [
    {
        TASKASSIGNMENT_ID: 101,
        TASK_ID: "TSK-001",
        TASK_TITLE: "Water Pipeline Inspection",
        EMP_NAME: "Ravi Sharma",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-12-01",
        DUEDATE: "2026-12-10",
        PRIORITY: "High",
        STATUSNAME: "In Progress",
    },
    {
        TASKASSIGNMENT_ID: 102,
        TASK_ID: "TSK-002",
        TASK_TITLE: "Road Maintenance Survey",
        EMP_NAME: "Priya Menon",
        DEPT_NAME: "Public Works",
        ASSIGNEDDATE: "2026-12-02",
        DUEDATE: "2026-12-12",
        PRIORITY: "Medium",
        STATUSNAME: "Assigned",
    },
    {
        TASKASSIGNMENT_ID: 103,
        TASK_ID: "TSK-003",
        TASK_TITLE: "Property Tax Data Verification",
        EMP_NAME: "Amit Patel",
        DEPT_NAME: "Accounts",
        ASSIGNEDDATE: "2026-12-03",
        DUEDATE: "2026-12-08",
        PRIORITY: "Critical",
        STATUSNAME: "Completed",
    },
    {
        TASKASSIGNMENT_ID: 104,
        TASK_ID: "TSK-004",
        TASK_TITLE: "Employee Attendance Audit",
        EMP_NAME: "Sneha Iyer",
        DEPT_NAME: "HR",
        ASSIGNEDDATE: "2026-12-04",
        DUEDATE: "2026-12-15",
        PRIORITY: "Low",
        STATUSNAME: "New",
    },
    {
        TASKASSIGNMENT_ID: 105,
        TASK_ID: "TSK-005",
        TASK_TITLE: "Street Light Maintenance",
        EMP_NAME: "Rahul Verma",
        DEPT_NAME: "Electrical",
        ASSIGNEDDATE: "2026-12-05",
        DUEDATE: "2026-12-11",
        PRIORITY: "High",
        STATUSNAME: "Submitted",
    },
    {
        TASKASSIGNMENT_ID: 106,
        TASK_ID: "TSK-006",
        TASK_TITLE: "Drainage Cleaning Inspection",
        EMP_NAME: "Neha Kulkarni",
        DEPT_NAME: "Sanitation",
        ASSIGNEDDATE: "2026-12-06",
        DUEDATE: "2026-12-14",
        PRIORITY: "Medium",
        STATUSNAME: "In Progress",
    },
    {
        TASKASSIGNMENT_ID: 107,
        TASK_ID: "TSK-007",
        TASK_TITLE: "Building Permission Verification",
        EMP_NAME: "Karan Shah",
        DEPT_NAME: "Town Planning",
        ASSIGNEDDATE: "2026-12-07",
        DUEDATE: "2026-12-18",
        PRIORITY: "Critical",
        STATUSNAME: "Rework",
    },
    {
        TASKASSIGNMENT_ID: 108,
        TASK_ID: "TSK-008",
        TASK_TITLE: "Water Quality Testing",
        EMP_NAME: "Pooja Nair",
        DEPT_NAME: "Water Supply",
        ASSIGNEDDATE: "2026-12-08",
        DUEDATE: "2026-12-16",
        PRIORITY: "High",
        STATUSNAME: "Assigned",
    },
    {
        TASKASSIGNMENT_ID: 109,
        TASK_ID: "TSK-009",
        TASK_TITLE: "Annual Budget Preparation",
        EMP_NAME: "Vikram Joshi",
        DEPT_NAME: "Accounts",
        ASSIGNEDDATE: "2026-12-09",
        DUEDATE: "2026-12-20",
        PRIORITY: "Medium",
        STATUSNAME: "Completed",
    },
    {
        TASKASSIGNMENT_ID: 110,
        TASK_ID: "TSK-010",
        TASK_TITLE: "Public Grievance Resolution",
        EMP_NAME: "Anjali Deshmukh",
        DEPT_NAME: "Administration",
        ASSIGNEDDATE: "2026-12-10",
        DUEDATE: "2026-12-17",
        PRIORITY: "Low",
        STATUSNAME: "New",
    },
];


const TaskAssignmentRegister = () => {
    const { user } = useAuth();
    const { setLoading } = useLoader();

    const [departments, setDepartments] = useState([]);
    const [records, setRecords] = useState([]);

    const [filters, setFilters] = useState({
        deptId: "",
        fromDate: "",
        toDate: "",
    });

    const [searched, setSearched] = useState(false);

    // Fetch department dropdown
    const fetchDepartments = async () => {
        try {
            const response = await apiClient.get(
                "/getDepartmentDropdown"
            );

            if (response.data?.success) {
                setDepartments(response.data.data || []);
            }
        } catch (error) {
            console.error("Department dropdown error:", error);
            toast.error("Failed to load departments");
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    // Handle filter changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Search records
    const handleSearch = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setSearched(true);

            // Simulate API response
            setRecords(dummyRecords);

        } catch (error) {
            console.error(error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }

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

        //     const payload = {
        //         deptId: filters.deptId,
        //         fromDate: filters.fromDate,
        //         toDate: filters.toDate,
        //         userId: user?.userId,
        //         ulbId: user?.ulbId,
        //     };

        //     const response = await apiClient.post(
        //         "/getTaskAssignmentRegister",
        //         payload
        //     );

        //     if (response.data?.success) {
        //         setRecords(response.data.data || []);

        //         if (!response.data.data?.length) {
        //             toast.info("No records found");
        //         }
        //     } else {
        //         setRecords([]);
        //         toast.error(
        //             response.data?.message || "Failed to fetch records"
        //         );
        //     }
        // } catch (error) {
        //     console.error("Task assignment register error:", error);
        //     setRecords([]);
        //     toast.error("Something went wrong while fetching records");
        // } finally {
        //     hideLoader();
        // }
    };

    // Reset filters
    const handleReset = () => {
        setFilters({
            deptId: "",
            fromDate: "",
            toDate: "",
        });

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
            "Task ID": item.TASK_ID,
            "Task Title": item.TASK_TITLE,
            "Assigned To": item.EMP_NAME,
            "Department": item.DEPT_NAME,
            "Assigned Date": formatDate(item.ASSIGNEDDATE),
            "Due Date": formatDate(item.DUEDATE),
            "Priority": item.PRIORITY,
            "Status": item.STATUSNAME,
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Task Assignment Register"
        );

        XLSX.writeFile(
            workbook,
            "Task_Assignment_Register.xlsx"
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

        doc.text(
            "Task Assignment Register",
            14,
            15
        );

        doc.setFontSize(10);

        doc.text(
            `From Date: ${filters.fromDate}    To Date: ${filters.toDate}`,
            14,
            23
        );

        const tableRows = records.map((item, index) => [
            index + 1,
            item.TASK_ID || "-",
            item.TASK_TITLE || "-",
            item.EMP_NAME || "-",
            item.DEPT_NAME || "-",
            formatDate(item.ASSIGNEDDATE),
            formatDate(item.DUEDATE),
            item.PRIORITY || "-",
            item.STATUSNAME || "-",
        ]);

        autoTable(doc, {
            startY: 30,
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
            ]],
            body: tableRows,
            theme: "grid",
            styles: {
                fontSize: 8,
                cellPadding: 3,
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

        doc.save("Task_Assignment_Register.pdf");
    };

    // Date formatting
    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN");
    };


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

                {/* Page Header */}
                <section className="hero">
                    <div className="hrow">
                        <div className="ttl">
                            <div className="hic">
                                <ClipboardList className="i" size={22} />
                            </div>

                            <div>
                                <div className="crumb">
                                    <a href="/dashboard">Home</a>
                                    {" "}› Task Management › Task Assignment Register
                                </div>

                                <h1>Task Assignment Register</h1>

                                <p>
                                    View and export all the tasks that you have assigned.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Search Filter Card */}
                <div className="tar-card">

                    <div className="tar-card-header">
                        <div className="tar-heading-icon">
                            <Search size={19} />
                        </div>

                        <div>
                            <h3>Search Task Assignments</h3>
                            <p>Filter records using department and date range.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSearch}>

                        <div className="tar-filter-grid">

                            {/* Department */}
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

                            {/* From Date */}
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

                            {/* To Date */}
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

                {/* Results Card */}
                {searched && (
                    <div className="tar-card tar-results-card">

                        {/* Results Header */}
                        <div className="tar-card-header tar-results-header">

                            <div className="tar-results-title">
                                <div className="tar-heading-icon">
                                    <ClipboardList size={19} />
                                </div>

                                <div>
                                    <h3>Task Assignment Records</h3>
                                    <p>
                                        Records matching your selected filters
                                    </p>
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

                        {/* Record Count */}
                        <div className="tar-record-info">
                            <div>
                                Total Records:
                                <strong>{records.length}</strong>
                            </div>

                            <div className="tar-filter-summary">
                                <span>
                                    From: {formatDate(filters.fromDate)}
                                </span>
                                <span>
                                    To: {formatDate(filters.toDate)}
                                </span>
                            </div>
                        </div>

                        {/* Table */}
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
                                    </tr>
                                </thead>

                                <tbody>

                                    {records.length > 0 ? (
                                        records.map((item, index) => (
                                            <tr
                                                key={
                                                    item.TASKASSIGNMENT_ID || index
                                                }
                                            >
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

                                                <td>
                                                    {formatDate(item.ASSIGNEDDATE)}
                                                </td>

                                                <td>
                                                    {formatDate(item.DUEDATE)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`tar-priority ${item.PRIORITY?.toLowerCase() || ""
                                                            }`}
                                                    >
                                                        {item.PRIORITY || "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="tar-status">
                                                        {item.STATUSNAME || "-"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="9"
                                                className="tar-empty"
                                            >
                                                <div className="tar-empty-content">
                                                    <Inbox size={35} />
                                                    <strong>No Records Found</strong>
                                                    <span>
                                                        No task assignments were found
                                                        for the selected filters.
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>
                        </div>

                        {/* Table Footer */}
                        <div className="tar-table-footer">
                            Showing {records.length} records
                        </div>

                    </div>
                )}

            </div>
        </Layout>
    );

};

export default TaskAssignmentRegister;
