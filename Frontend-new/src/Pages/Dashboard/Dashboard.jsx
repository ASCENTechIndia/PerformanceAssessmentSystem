import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../../Components/Layout";
import apiClient from "../../../apiClient";
import { useAuth } from "../../Context/AuthContext";
import { useLoader } from "../../Context/LoaderContext";

// Import Components
import DashboardStats from "./DashboardStats";
import DashboardCharts from "./DashboardCharts";
import DashboardRecentTasks from "./DashboardRecentTasks";
import TaskOverdueChart from "./TaskOverdueChart";
import MonthlyBarChart from "./MonthlyBarChart";

const mapApiRow = (row) => ({
  id: row.TASK_ID || "",
  title: row.TASK_TITLE || "",
  statusName: row.STATUSNAME || "",
  taskTypeCode: row.TASKTYPE || "",
  assignTo: row.ASSIGNTO_ENGNAME || "",
  bgColor: row.BGCOLOR || "",
  foreColor: row.FORECOLOR || "",
});

const Dashboard = () => {
  const { user } = useAuth();
  const userId = user?.userId;
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);

  const [overdueData] = useState({ total: 120, overdue: 18 });
  const [monthlyData] = useState([
    { month: "Jul", total: 45, completed: 40 },
    { month: "Aug", total: 52, completed: 48 },
    { month: "Sep", total: 38, completed: 35 },
    { month: "Oct", total: 65, completed: 55 },
    { month: "Nov", total: 70, completed: 62 },
    { month: "Dec", total: 48, completed: 30 },
  ]);

  // Fetch Real Data for KPI & Recent Tasks
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        const res = await apiClient.get(`/getTaskList?userId=${userId}`);
        if (res?.success && Array.isArray(res.data)) {
          setTasks(res.data.map(mapApiRow));
        }
      } catch (err) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [userId]);

  // Calculate Stats
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.statusName === "Completed").length;
    const inProgress = tasks.filter(
      (t) => t.statusName === "In Progress",
    ).length;
    const notAssigned = tasks.filter(
      (t) => t.statusName === "Not Assign" || !t.assignTo,
    ).length;

    const myTasks = tasks.filter((t) => t.taskTypeCode === "C");
    const assignedTasks = tasks.filter((t) => t.taskTypeCode === "A");

    const myTasksCompleted = myTasks.filter(
      (t) => t.statusName === "Completed",
    ).length;
    const assignedTasksCompleted = assignedTasks.filter(
      (t) => t.statusName === "Completed",
    ).length;

    // ✅ FIX: Added 'completed' to the return objects
    return {
      main: { total, completed, inProgress, notAssigned },
      myTaskStats: {
        total: myTasks.length,
        completed: myTasksCompleted, // Added
        percentage: myTasks.length
          ? Math.round((myTasksCompleted / myTasks.length) * 100)
          : 0,
      },
      assignedTaskStats: {
        total: assignedTasks.length,
        completed: assignedTasksCompleted, // Added
        percentage: assignedTasks.length
          ? Math.round((assignedTasksCompleted / assignedTasks.length) * 100)
          : 0,
      },
    };
  }, [tasks]);

  return (
    <Layout
      title="Dashboard"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Dashboard",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* HERO SECTION */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <svg
                  className="i"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
                </svg>
              </div>
              <div>
                <div className="crumb">
                  Welcome back, {user?.username || "User"}
                </div>
                <h1>Performance Dashboard</h1>
                <p>Here is an overview of your tasks and team performance.</p>
              </div>
            </div>
            <div className="hbtn">
              <button
                className="hb w"
                onClick={() => navigate("/task-management/tasks")}
              >
                Go to Task List
              </button>
            </div>
          </div>

          <DashboardStats stats={stats.main} />
        </section>

        {/* MIDDLE SECTION: Completion Charts */}
        {/* ✅ FIX: Now referencing values from the 'stats' object */}
        <DashboardCharts
          myTaskStats={stats.myTaskStats}
          assignedTaskStats={stats.assignedTaskStats}
        />

        {/* NEW SECTION: Monthly Bar Chart & Overdue Donut */}
        <div
          className="grid r2"
          style={{ gridTemplateColumns: "2fr 1fr", gap: "20px" }}
        >
          <MonthlyBarChart monthlyData={monthlyData} />
          <TaskOverdueChart overdueData={overdueData} />
        </div>

        {/* BOTTOM SECTION: Recent Tasks */}
        <DashboardRecentTasks tasks={tasks} />
      </div>
    </Layout>
  );
};

export default Dashboard;
