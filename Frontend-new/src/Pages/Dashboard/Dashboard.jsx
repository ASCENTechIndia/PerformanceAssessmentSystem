// import { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "sonner";
// import Layout from "../../Components/Layout";
// import apiClient from "../../../apiClient";
// import { useAuth } from "../../Context/AuthContext";
// import { useLoader } from "../../Context/LoaderContext";

// import DashboardStats from "./DashboardStats";
// import DashboardCharts from "./DashboardCharts";
// import DashboardRecentTasks from "./DashboardRecentTasks";
// import TaskOverdueChart from "./TaskOverdueChart";
// import MonthlyBarChart from "./MonthlyBarChart";

// const mapApiRow = (row) => ({
//   id: row.TASK_ID || "",
//   title: row.TASK_TITLE || "",
//   statusName: row.STATUSNAME || "",
//   taskTypeCode: row.TASKTYPE || "",
//   assignTo: row.ASSIGNTO_ENGNAME || "",
//   bgColor: row.BGCOLOR || "",
//   foreColor: row.FORECOLOR || "",
// });

// const Dashboard = () => {
//   const { user } = useAuth();
//   const userId = user?.userId;
//   const { setLoading } = useLoader();
//   const navigate = useNavigate();

//   const [tasks, setTasks] = useState([]);

//   // 🔴 DUMMY DATA FOR MONTHLY CHART
//   const [monthlyData] = useState([
//     { month: "Jul", total: 45, completed: 30, assigned: 10 },
//     { month: "Aug", total: 52, completed: 40, assigned: 12 },
//     { month: "Sep", total: 38, completed: 20, assigned: 15 },
//     { month: "Oct", total: 65, completed: 45, assigned: 20 },
//     { month: "Nov", total: 70, completed: 50, assigned: 15 },
//     { month: "Dec", total: 48, completed: 25, assigned: 23 },
//   ]);


//   const [dummyMyTaskStats] = useState({
//     total: 42,
//     completed: 28,
//     overdue: 7,
//     percentage: 67,
//   });

//   const [dummyAssignedTaskStats] = useState({
//     total: 65,
//     completed: 48,
//     overdue: 12,
//     percentage: 74,
//   });


//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       if (!userId) return;
//       setLoading(true);
//       try {
//         const res = await apiClient.get(`/getTaskList?userId=${userId}`);
//         if (res?.success && Array.isArray(res.data)) {
//           setTasks(res.data.map(mapApiRow));
//         }
//       } catch (err) {
//         toast.error("Failed to load dashboard data");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchDashboardData();
//   }, [userId]);

//   // Calculate Stats (For KPI + Completion Donuts)
//   const stats = useMemo(() => {
//     const total = tasks.length;
//     const completed = tasks.filter((t) => t.statusName === "Completed").length;
//     const inProgress = tasks.filter((t) => t.statusName === "In Progress").length;
//     const notAssigned = tasks.filter(
//       (t) => t.statusName === "Not Assign" || !t.assignTo
//     ).length;

//     const myTasks = tasks.filter((t) => t.taskTypeCode === "C");
//     const assignedTasks = tasks.filter((t) => t.taskTypeCode === "A");

//     const myTasksCompleted = myTasks.filter(
//       (t) => t.statusName === "Completed"
//     ).length;
//     const assignedTasksCompleted = assignedTasks.filter(
//       (t) => t.statusName === "Completed"
//     ).length;

//     return {
//       main: { total, completed, inProgress, notAssigned },
//       myTaskStats: {
//         total: myTasks.length,
//         completed: myTasksCompleted,
//         percentage: myTasks.length
//           ? Math.round((myTasksCompleted / myTasks.length) * 100)
//           : 0,
//       },
//       assignedTaskStats: {
//         total: assignedTasks.length,
//         completed: assignedTasksCompleted,
//         percentage: assignedTasks.length
//           ? Math.round((assignedTasksCompleted / assignedTasks.length) * 100)
//           : 0,
//       },
//     };
//   }, [tasks]);

//   return (
//     <Layout
//       title="Dashboard"
//       breadcrumb={{
//         homeLink: "/dashboard",
//         homeText: "Home",
//         current: "Dashboard",
//       }}
//     >
//       <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
//         {/* HERO SECTION */}
//         <section className="hero">
//           <div className="hrow">
//             <div className="ttl">
//               <div className="hic">
//                 <svg
//                   className="i"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                 >
//                   <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
//                 </svg>
//               </div>
//               <div>
//                 <div className="crumb">
//                   Welcome back, {user?.username || "User"}
//                 </div>
//                 <h1>Performance Dashboard</h1>
//                 <p>Here is an overview of your tasks and team performance.</p>
//               </div>
//             </div>
//             <div className="hbtn">
//               <button
//                 className="hb w"
//                 onClick={() => navigate("/task-management/tasks")}
//               >
//                 Go to Task List
//               </button>
//             </div>
//           </div>

//           <DashboardStats stats={stats.main} />
//         </section>

//         {/* COMPLETION DONUTS (Real Data) */}
//         <DashboardCharts
//           myTaskStats={stats.myTaskStats}
//           assignedTaskStats={stats.assignedTaskStats}
//         />

//         {/* MONTHLY BAR + OVERDUE DONUTS */}
//         <div
//           className="grid r2"
//           style={{ gridTemplateColumns: "2fr 1fr", gap: "20px" }}
//         >
//           <MonthlyBarChart monthlyData={monthlyData} />

//           <TaskOverdueChart
//             myTaskStats={dummyMyTaskStats}
//             assignedTaskStats={dummyAssignedTaskStats}
//           />
//         </div>

//         {/* RECENT TASKS */}
//         {/* <DashboardRecentTasks tasks={tasks} /> */}
//       </div>
//     </Layout>
//   );
// };

// export default Dashboard;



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
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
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
    percentage: total
      ? Math.round((completed / total) * 100)
      : 0,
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
  const userId = user?.userId;

  const { setLoading } = useLoader();
  const navigate = useNavigate();

  const today = new Date();

  // Default date filter: 01-12-2026 to current date
  const [fromDate, setFromDate] = useState(
    toInputDate(new Date(today.getFullYear(), 11, 1))
  );

  const [toDate, setToDate] = useState(toInputDate(today));

  const [myTaskStats, setMyTaskStats] = useState(initialStats);
  const [assignedTaskStats, setAssignedTaskStats] = useState(initialStats);

  const [myTaskOverdueStats, setMyTaskOverdueStats] =
    useState(initialStats);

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
      const [
        taskStatsRes,
        overdueRes,
        monthlyRes,
      ] = await Promise.all([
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

      console.log("Task Stats: ",taskStatsRes.data);

      // =========================================
      // 1. TASK COMPLETION STATISTICS
      // =========================================

      if (taskStatsRes?.success && Array.isArray(taskStatsRes.data)) {
        const assignedRow = taskStatsRes.data.find(
          (row) => row.TASKTYPE === "A"
        );

        const myTaskRow = taskStatsRes.data.find(
          (row) => row.TASKTYPE === "C"
        );

        setAssignedTaskStats(
          assignedRow ? mapCompletionStats(assignedRow) : initialStats
        );

        setMyTaskStats(
          myTaskRow ? mapCompletionStats(myTaskRow) : initialStats
        );
      } else {
        setAssignedTaskStats(initialStats);
        setMyTaskStats(initialStats);
      }

      // =========================================
      // 2. OVERDUE STATISTICS
      // =========================================

      console.log("Overdue Stats: ",overdueRes.data)

      if (overdueRes?.success && Array.isArray(overdueRes.data)) {
        const assignedRow = overdueRes.data.find(
          (row) => row.TASKTYPE === "A"
        );

        const myTaskRow = overdueRes.data.find(
          (row) => row.TASKTYPE === "C"
        );

        setAssignedOverdueStats(
          assignedRow ? mapOverdueStats(assignedRow) : initialStats
        );

        setMyTaskOverdueStats(
          myTaskRow ? mapOverdueStats(myTaskRow) : initialStats
        );
      } else {
        setAssignedOverdueStats(initialStats);
        setMyTaskOverdueStats(initialStats);
      }

      // =========================================
      // 3. MONTHLY STATISTICS
      // =========================================

      console.log("Monthly Res: ", monthlyRes.data);

      if (monthlyRes?.success && Array.isArray(monthlyRes.data)) {
        setAssignedMonthlyData(
          transformMonthlyData(monthlyRes.data, "A")
        );

        setMyTaskMonthlyData(
          transformMonthlyData(monthlyRes.data, "C")
        );
      } else {
        setAssignedMonthlyData([]);
        setMyTaskMonthlyData([]);
      }
    } catch (error) {
      console.error("Dashboard API error:", error);
      toast.error("Failed to load dashboard data");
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

              <p>
                Here is an overview of your tasks and team performance.
              </p>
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

