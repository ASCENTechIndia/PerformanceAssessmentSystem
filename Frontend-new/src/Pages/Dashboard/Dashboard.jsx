import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../../Components/Layout";
import apiClient from "../../../apiClient";
import { useAuth } from "../../Context/AuthContext";
import { useLoader } from "../../Context/LoaderContext";
import DashboardCharts from "./DashboardCharts";
import TaskOverdueChart from "./TaskOverdueChart";
import MonthlyBarChart from "./MonthlyBarChart";
import { useAlert } from "../../Context/AlertContext";

// Convert Date to YYYY-MM-DD for input[type="date"]
const toInputDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Convert YYYY-MM-DD to DD-MON-YYYY for API
const formatApiDate = (date) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];

  return `${day}-${months[Number(month) - 1]}-${year}`;
};

const initialStats = {
  total: 0,
  completed: 0,
  inProgress: 0,
  pending: 0,
  notAssigned: 0,
  percentage: 0,
  overdue: 0,
  overdueTotal: 0,
};

const mapCompletionStats = (row = {}) => {
  const total = Number(row.TOTAL_TASKS || 0);
  const completed = Number(row.COMPLETE_TASKS || 0);

  return {
    total,
    completed,
    inProgress: Number(row.INPROGRESS_TASKS || 0),
    pending: Number(row.PENDING_TASKS || 0),
    percentage: total ? Math.round((completed / total) * 100) : 0,
  };
};

const mapOverdueStats = (row = {}) => ({
  total: Number(row.TOTAL_TASKS || 0),
  completed: Number(row.COMPLETE_TASKS || 0),
  overdue: Number(row.OVERDUE_TASKS || 0),
  overdueTotal: Number(row.TOTAL_OPEN_TASKS || 0),
  onTrack: Number(row.ONTRACK_TASKS || 0),
  noDueDate: Number(row.NO_DUEDATE_TASKS || 0),
  overduePercentage: Number(row.OVERDUE_PERCENTAGE || 0),
  onTrackPercentage: Number(row.ONTRACK_PERCENTAGE || 0),
});

const transformMonthlyData = (data = [], taskType) =>
  data
    .filter((item) => item.TASKTYPE === taskType)
    .map((item) => ({
      month: `${item.MONTH_NAME} ${item.YEAR_NAME}`,
      total: Number(item.TOTAL_TASKS || 0),
      completed: Number(item.COMPLETE_TASKS || 0),
      assigned: Number(item.INPROGRESS_TASKS || 0),
      pending: Number(item.PENDING_TASKS || 0),
    }));

const Dashboard = () => {
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const userId = user?.userId;

  const { setLoading } = useLoader();
  const navigate = useNavigate();

  const today = new Date();

  // Default date filter: 01-12-2026 to current date
  const [fromDate, setFromDate] = useState(
    toInputDate(new Date(today.getFullYear(), 11, 1)),
  );

  const [toDate, setToDate] = useState(toInputDate(today));

  const [myTaskStats, setMyTaskStats] = useState(initialStats);
  const [assignedTaskStats, setAssignedTaskStats] = useState(initialStats);

  const [myTaskOverdueStats, setMyTaskOverdueStats] = useState(initialStats);

  const [assignedOverdueStats, setAssignedOverdueStats] =
    useState(initialStats);

  const [myTaskMonthlyData, setMyTaskMonthlyData] = useState([]);
  const [assignedMonthlyData, setAssignedMonthlyData] = useState([]);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    if (!userId || !fromDate || !toDate) return;

    const selectedDateParams = {
      fromDate: formatApiDate(fromDate),
      toDate: formatApiDate(toDate),
      empId: userId,
    };

    // Monthly chart always starts from January 1 of current year
    const currentYear = today.getFullYear();

    const monthlyDateParams = {
      fromDate: `01-JAN-${currentYear}`,
      toDate: formatApiDate(toInputDate(today)),
      empId: userId,
    };

    setLoading(true);

    try {
      const [taskStatsRes, overdueRes, monthlyRes] = await Promise.all([
        apiClient.get("/getTaskStats", {
          params: selectedDateParams,
        }),

        apiClient.get("/getTaskOverdueStats", {
          params: selectedDateParams,
        }),

        apiClient.get("/getMonthlyTaskStats", {
          params: monthlyDateParams,
        }),
      ]);

      // =========================================
      // 1. TASK COMPLETION STATISTICS
      // =========================================

      if (taskStatsRes?.success && Array.isArray(taskStatsRes.data)) {
        const assignedRow = taskStatsRes.data.find(
          (row) => row.TASKTYPE === "A",
        );

        const myTaskRow = taskStatsRes.data.find((row) => row.TASKTYPE === "C");

        setAssignedTaskStats(
          assignedRow ? mapCompletionStats(assignedRow) : initialStats,
        );

        setMyTaskStats(
          myTaskRow ? mapCompletionStats(myTaskRow) : initialStats,
        );
      } else {
        setAssignedTaskStats(initialStats);
        setMyTaskStats(initialStats);
      }

      // =========================================
      // 2. OVERDUE STATISTICS
      // =========================================

      if (overdueRes?.success && Array.isArray(overdueRes.data)) {
        const assignedRow = overdueRes.data.find((row) => row.TASKTYPE === "A");

        const myTaskRow = overdueRes.data.find((row) => row.TASKTYPE === "C");

        setAssignedOverdueStats(
          assignedRow ? mapOverdueStats(assignedRow) : initialStats,
        );

        setMyTaskOverdueStats(
          myTaskRow ? mapOverdueStats(myTaskRow) : initialStats,
        );
      } else {
        setAssignedOverdueStats(initialStats);
        setMyTaskOverdueStats(initialStats);
      }

      // =========================================
      // 3. MONTHLY STATISTICS
      // =========================================

      if (monthlyRes?.success && Array.isArray(monthlyRes.data)) {
        setAssignedMonthlyData(transformMonthlyData(monthlyRes.data, "A"));

        setMyTaskMonthlyData(transformMonthlyData(monthlyRes.data, "C"));
      } else {
        setAssignedMonthlyData([]);
        setMyTaskMonthlyData([]);
      }
    } catch (error) {
      console.error("Dashboard API error:", error);
      await showAlert(error.message || "Failed to load dashboard Data", "error");
    } finally {
      setLoading(false);
    }
  }, [userId, fromDate, toDate, setLoading]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <Layout
      title="Dashboard"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Dashboard",
      }}
    >
      <div className="performance-dashboard">
        {/* HEADER */}

        <section className="dashboard-hero">
          <div className="dashboard-hero-left">
            <div className="dashboard-home-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v12h14V9" />
                <path d="M9 21v-7h6v7" />
              </svg>
            </div>

            <div className="dashboard-heading">
              <div className="dashboard-welcome">
                Welcome back, {user?.username || "User"}!
              </div>

              <h1>Performance Dashboard</h1>

              <p>Here is an overview of your tasks and team performance.</p>
            </div>
          </div>

          <div className="dashboard-hero-right">
            {/* DATE FILTER */}

            <div className="dashboard-date-filter">
              <div className="date-field">
                <span className="date-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 10h18" />
                  </svg>
                </span>

                <div>
                  <label>From Date</label>
                  <input
                    type="date"
                    value={fromDate}
                    max={toDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="date-divider" />

              <div className="date-field">
                <div>
                  <label>To Date</label>
                  <input
                    type="date"
                    value={toDate}
                    min={fromDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              className="dashboard-task-button"
              onClick={() => navigate("/task-management/tasks")}
            >
              Go to Task List
              <span>→</span>
            </button>
          </div>
        </section>

        {/* COMPLETION DONUT CARDS */}

        <DashboardCharts
          myTaskStats={myTaskStats}
          assignedTaskStats={assignedTaskStats}
        />

        {/* MY TASK ROW */}

        <div className="dashboard-content-grid">
          <MonthlyBarChart
            title="My Task Overview"
            monthlyData={myTaskMonthlyData}
          />

          <div className="dashboard-overdue-grid">
            <TaskOverdueChart
              title="My Task Overdue Analysis"
              label="My Task"
              stats={myTaskOverdueStats}
            />
          </div>
        </div>

        {/* ASSIGNED BY ME ROW */}

        <div className="dashboard-content-grid">
          <MonthlyBarChart
            title="Assigned By Me"
            monthlyData={assignedMonthlyData}
          />

          <div className="dashboard-overdue-grid">
            <TaskOverdueChart
              title="Assigned Overdue Analysis"
              label="Assigned/Created By Me"
              stats={assignedOverdueStats}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
