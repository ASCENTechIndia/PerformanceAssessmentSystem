// import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

// // Tooltip shown when you hover a donut section
// const DonutTooltip = ({ active, payload }) => {
//   if (!active || !payload?.length) return null;
//   const { name, value, payload: entry } = payload[0];

//   return (
//     <div
//       style={{
//         background: "var(--txt)",
//         color: "#fff",
//         padding: "7px 12px",
//         borderRadius: 10,
//         fontSize: 12,
//         fontWeight: 600,
//         display: "flex",
//         alignItems: "center",
//         gap: 8,
//         boxShadow: "0 8px 20px rgba(17,26,58,.25)",
//       }}
//     >
//       <span
//         style={{
//           width: 8,
//           height: 8,
//           borderRadius: "50%",
//           background: entry.dot || entry.fill,
//         }}
//       />
//       {entry.empty
//         ? "No tasks"
//         : `${name}: ${value} ${value === 1 ? "task" : "tasks"} (${entry.pct}%)`}
//     </div>
//   );
// };

// const DonutChart = ({ percentage, color, label, total, completed }) => {
//   const pending = Math.max(0, total - completed);

//   const data =
//     total > 0
//       ? [
//           { name: "Completed", value: completed, fill: color, pct: percentage },
//           {
//             name: "Pending",
//             value: pending,
//             fill: "var(--line)",
//             dot: "var(--mut2)",
//             pct: 100 - percentage,
//           },
//         ]
//       : [{ name: "No tasks", value: 1, fill: "var(--line)", empty: true }];

//   return (
//     <div className="card" style={{ padding: "24px", textAlign: "center" }}>
//       <h3
//         style={{
//           fontSize: "14px",
//           fontWeight: "800",
//           marginBottom: "20px",
//           color: "var(--txt)",
//         }}
//       >
//         {label}
//       </h3>

//       <div
//         style={{
//           position: "relative",
//           width: 150,
//           height: 150,
//           margin: "0 auto",
//         }}
//       >
//         <ResponsiveContainer width="100%" height="100%">
//           <PieChart>
//             <Pie
//               data={data}
//               dataKey="value"
//               nameKey="name"
//               innerRadius={55}
//               outerRadius={75}
//               startAngle={90}
//               endAngle={-270}
//               stroke="none"
//             />
//             <Tooltip
//               content={<DonutTooltip />}
//               wrapperStyle={{ zIndex: 20, outline: "none" }}
//             />
//           </PieChart>
//         </ResponsiveContainer>

//         {/* Centre text (pointer-events none so hover still reaches the chart) */}
//         <div
//           style={{
//             position: "absolute",
//             inset: 0,
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "center",
//             pointerEvents: "none",
//           }}
//         >
//           <b style={{ fontSize: "28px", color: "var(--txt)", lineHeight: 1 }}>
//             {percentage}%
//           </b>
//           <div
//             style={{ fontSize: "11px", color: "var(--mut)", marginTop: "4px" }}
//           >
//             Completed
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const DashboardCharts = ({ myTaskStats, assignedTaskStats }) => {
//   return (
//     <div
//       className="grid gird-cols-1 md:grid-cols-2"
//     >
//       <DonutChart
//         percentage={myTaskStats.percentage}
//         color="var(--pri)"
//         label="My Tasks Completion"
//         total={myTaskStats.total}
//         completed={myTaskStats.completed}
//       />
//       <DonutChart
//         percentage={assignedTaskStats.percentage}
//         color="var(--cy)"
//         label="Assigned By Me Completion"
//         total={assignedTaskStats.total}
//         completed={assignedTaskStats.completed}
//       />
//     </div>
//   );
// };

// export default DashboardCharts;


import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// import "./Dashboard.css";

// Tooltip
const DonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const { name, value, payload: entry } = payload[0];

  return (
    <div className="dashboard-chart-tooltip">
      <span
        className="tooltip-dot"
        style={{
          background: entry.dot || entry.fill,
        }}
      />

      {entry.empty
        ? "No tasks"
        : `${name}: ${value} tasks (${entry.pct}%)`}
    </div>
  );
};


// Reusable Donut Chart
const DonutChart = ({
  percentage,
  color,
  total,
  completed,
}) => {
  const pending = Math.max(0, total - completed);

  const data = total > 0
    ? [
      {
        name: "Completed",
        value: completed,
        fill: color,
        pct: percentage,
      },
      {
        name: "Pending",
        value: pending,
        fill: "#eeedf8",
        dot: "#eeedf8",
        pct: 100 - percentage,
      },
    ]
    : [
      {
        name: "No tasks",
        value: 1,
        fill: "#eeedf8",
        empty: true,
      },
    ];

  return (
    <div className="dashboard-completion-donut">

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>

          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="72%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            stroke="none"
            paddingAngle={0}
          />

          <Tooltip
            content={<DonutTooltip />}
            wrapperStyle={{
              zIndex: 20,
              outline: "none",
            }}
          />

        </PieChart>
      </ResponsiveContainer>

      <div className="dashboard-donut-center">
        <strong>{percentage}%</strong>
        <span>Total: {total}</span>
      </div>

    </div>
  );
};


// Reusable Completion Card
const CompletionCard = ({
  title,
  stats,
  type,
}) => {
  const isMyTask = type === "my";
  // console.log(stats);

  const items = [
    {
      label: "Total Cases",
      value: stats.total,
      color: "#2684f5",
    },
    {
      label: "Completed",
      value: stats.completed,
      color: "#16c777",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      color: "#9160f5",
    },
    {
      // label: isMyTask ? "Pending" : "Not Assigned",
      // value: isMyTask ? stats.pending : stats.notAssigned,
      // color: isMyTask ? "#ff8725" : "#e91456",
      label: "Pending",
      value: stats.pending,
      color: "#ff8725",
    },
  ];

  return (
    <div className="card dashboard-completion-card">

      <div className="dashboard-card-title">
        <span className="dashboard-title-indicator" />
        <h3>{title}</h3>
      </div>

      <div className="dashboard-completion-content">

        {/* Donut */}

        <div className="dashboard-donut-wrapper">

          <DonutChart
            percentage={stats.percentage}
            color={isMyTask ? "#5752ee" : "#13bfd0"}
            total={stats.total}
            completed={stats.completed}
          />

        </div>

        {/* Divider */}

        <div className="dashboard-completion-divider" />

        {/* Statistics */}

        <div className="dashboard-completion-legend">

          {items.map((item) => (
            <div
              className="dashboard-completion-item"
              key={item.label}
            >

              <span
                className="dashboard-legend-dot"
                style={{
                  background: item.color,
                }}
              />

              <span className="dashboard-legend-label">
                {item.label}
              </span>

              <strong>{item.value}</strong>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
};


// Main Component
const DashboardCharts = ({
  myTaskStats,
  assignedTaskStats,
}) => {
  return (
    <div className="dashboard-completion-grid">

      <CompletionCard
        title="My Task"
        stats={myTaskStats}
        type="my"
      />

      <CompletionCard
        title="Assigned By Me"
        stats={assignedTaskStats}
        type="assigned"
      />

    </div>
  );
};

export default DashboardCharts;

