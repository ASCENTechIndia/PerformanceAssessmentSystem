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


import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import Layout from "../../Components/Layout";
import apiClient from "../../../apiClient";
import { useAuth } from "../../Context/AuthContext";
import { useLoader } from "../../Context/LoaderContext";

import DashboardCharts from "./DashboardCharts";
import TaskOverdueChart from "./TaskOverdueChart";
import MonthlyBarChart from "./MonthlyBarChart";

// import "./Dashboard.css";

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

  // Date filters
  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-11-30");

  // Dummy data for My Task
  const myTaskStats = {
    total: 16,
    completed: 10,
    inProgress: 4,
    pending: 2,
    percentage: 64,
    overdue: 7,
    overdueTotal: 42,
  };

  // Dummy data for Assigned By Me
  const assignedTaskStats = {
    total: 12,
    completed: 8,
    inProgress: 3,
    notAssigned: 1,
    percentage: 67,
    overdue: 12,
    overdueTotal: 65,
  };

  // Dummy monthly data for My Task
  const myTaskMonthlyData = [
    { month: "Jun", total: 63, completed: 27, assigned: 12 },
    { month: "Jul", total: 70, completed: 30, assigned: 15 },
    { month: "Aug", total: 73, completed: 32, assigned: 15 },
    { month: "Sep", total: 56, completed: 18, assigned: 14 },
    { month: "Oct", total: 87, completed: 32, assigned: 18 },
    { month: "Nov", total: 90, completed: 33, assigned: 21 },
    { month: "Dec", total: 70, completed: 22, assigned: 20 },
  ];

  // Dummy monthly data for Assigned By Me
  const assignedMonthlyData = [
    { month: "Jun", total: 63, completed: 27, assigned: 12 },
    { month: "Jul", total: 70, completed: 30, assigned: 15 },
    { month: "Aug", total: 73, completed: 32, assigned: 15 },
    { month: "Sep", total: 56, completed: 18, assigned: 14 },
    { month: "Oct", total: 87, completed: 32, assigned: 18 },
    { month: "Nov", total: 90, completed: 33, assigned: 21 },
    { month: "Dec", total: 70, completed: 22, assigned: 20 },
  ];

  // Fetch existing task list API
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!userId) return;

      setLoading(true);

      try {
        const res = await apiClient.get(
          `/getTaskList?userId=${userId}`
        );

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
  }, [userId, setLoading]);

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

        {/* ================= HEADER ================= */}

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

            {/* TASK LIST BUTTON */}

            <button
              className="dashboard-task-button"
              onClick={() =>
                navigate("/task-management/tasks")
              }
            >
              Go to Task List
              <span>→</span>
            </button>

          </div>

        </section>


        {/* ================= COMPLETION DONUT CARDS ================= */}

        <DashboardCharts
          myTaskStats={myTaskStats}
          assignedTaskStats={assignedTaskStats}
        />


        {/* ================= FIRST ROW ================= */}

        <div className="dashboard-content-grid">

          <MonthlyBarChart
            title="My Task Overview"
            monthlyData={myTaskMonthlyData}
          />


          <div className="dashboard-overdue-grid">

            <TaskOverdueChart
              title="My Task Overdue Analysis"
              label="My Task"
              stats={myTaskStats}
            />

          </div>


        </div>


        {/* ================= SECOND ROW ================= */}

        <div className="dashboard-content-grid">

          <MonthlyBarChart
            title="Assigned By Me"
            monthlyData={assignedMonthlyData}
          />

          <div className="dashboard-overdue-grid">
            <TaskOverdueChart
              title="Assigned Task Overdue Analysis"
              label="Assigned/Created By Me"
              stats={assignedTaskStats}
            />
          </div>



        </div>

      </div>
    </Layout>
  );
};

export default Dashboard;

