// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";

// // Top -> bottom order of the stacked bar
// const SERIES = [
//   { key: "total", label: "Total Tasks", color: "var(--pri)" },
//   { key: "completed", label: "Completed", color: "var(--cy)" },
//   { key: "assigned", label: "Assigned / Created", color: "#8b5cf6" },
// ];

// // Tooltip: month + all three values
// const MonthTooltip = ({ active, payload }) => {
//   if (!active || !payload?.length) return null;
//   const row = payload[0].payload;

//   return (
//     <div
//       style={{
//         background: "var(--txt)",
//         color: "#fff",
//         padding: "10px 14px",
//         borderRadius: 12,
//         fontSize: 12,
//         boxShadow: "0 8px 20px rgba(17,26,58,.25)",
//         minWidth: 170,
//       }}
//     >
//       <div style={{ fontWeight: 800, marginBottom: 8 }}>{row.month}</div>
//       {SERIES.map((s) => (
//         <div
//           key={s.key}
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 8,
//             padding: "2px 0",
//             fontWeight: 600,
//           }}
//         >
//           <span
//             style={{
//               width: 8,
//               height: 8,
//               borderRadius: 2,
//               background: s.color,
//               flexShrink: 0,
//             }}
//           />
//           <span style={{ opacity: 0.85 }}>{s.label}</span>
//           <b style={{ marginLeft: "auto" }}>{row[s.key] ?? 0}</b>
//         </div>
//       ))}
//     </div>
//   );
// };

// const MonthlyBarChart = ({ monthlyData }) => {
//   return (
//     <div className="card" style={{ padding: "24px", height: "100%" }}>
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           flexWrap: "wrap",
//           gap: "12px",
//           marginBottom: "24px",
//         }}
//       >
//         <h3
//           style={{ fontSize: "14px", fontWeight: "800", color: "var(--txt)" }}
//         >
//           Monthly Task Overview
//         </h3>

//         {/* Chart Legend */}
//         <div
//           style={{
//             display: "flex",
//             gap: "16px",
//             flexWrap: "wrap",
//             fontSize: "11px",
//             fontWeight: "600",
//           }}
//         >
//           {SERIES.map((s) => (
//             <div
//               key={s.key}
//               style={{ display: "flex", alignItems: "center", gap: "6px" }}
//             >
//               <span
//                 style={{
//                   width: "8px",
//                   height: "8px",
//                   borderRadius: "2px",
//                   background: s.color,
//                 }}
//               ></span>
//               {s.label}
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Chart Area */}
//       <div style={{ width: "100%", height: 240 }}>
//         <ResponsiveContainer width="100%" height="100%">
//           <BarChart
//             data={monthlyData}
//             margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
//           >
//             <CartesianGrid
//               strokeDasharray="4 4"
//               vertical={false}
//               stroke="var(--line)"
//             />
//             <XAxis
//               dataKey="month"
//               axisLine={false}
//               tickLine={false}
//               tick={{ fontSize: 11, fontWeight: 600, fill: "var(--mut)" }}
//             />
//             <YAxis
//               allowDecimals={false}
//               axisLine={false}
//               tickLine={false}
//               tick={{ fontSize: 11, fill: "var(--mut2)" }}
//             />
//             <Tooltip
//               content={<MonthTooltip />}
//               cursor={{ fill: "rgba(79,70,229,.06)" }}
//               wrapperStyle={{ zIndex: 20, outline: "none" }}
//             />


//             <Bar
//               dataKey="assigned"
//               stackId="tasks"
//               fill="#8b5cf6"
//               barSize={32}
//             />
//             <Bar
//               dataKey="completed"
//               stackId="tasks"
//               fill="var(--cy)"
//               barSize={32}
//             />
//             <Bar
//               dataKey="total"
//               stackId="tasks"
//               fill="var(--pri)"
//               barSize={32}
//               radius={[6, 6, 0, 0]}
//             />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };

// export default MonthlyBarChart;



import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// import "./Dashboard.css";

const SERIES = [
  {
    key: "remaining",
    label: "Total Tasks",
    color: "#5752ee",
  },
  {
    key: "completed",
    label: "Completed",
    color: "#13bfd0",
  },
  {
    key: "assigned",
    label: "Assigned / Created",
    color: "#9460f5",
  },
];

// Tooltip
const MonthTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const row = payload[0].payload;

  return (
    <div className="dashboard-month-tooltip">

      <div className="month-tooltip-title">
        {row.month}
      </div>

      <div className="month-tooltip-row">
        <span>Total Tasks</span>
        <strong>{row.total}</strong>
      </div>

      <div className="month-tooltip-row">
        <span>Completed</span>
        <strong>{row.completed}</strong>
      </div>

      <div className="month-tooltip-row">
        <span>Assigned / Created</span>
        <strong>{row.assigned}</strong>
      </div>

    </div>
  );
};


const MonthlyBarChart = ({
  monthlyData,
  title = "Monthly Task Overview",
}) => {

  // Calculate remaining tasks for the stacked chart
  const chartData = monthlyData.map((item) => ({
    ...item,
    remaining: Math.max(
      0,
      item.total - item.completed - item.assigned
    ),
  }));

  return (
    <div className="card dashboard-monthly-card">

      {/* Header */}

      <div className="dashboard-chart-header">

        <div className="dashboard-card-title">
          <span className="dashboard-title-indicator" />
          <h3>{title}</h3>
        </div>

        {/* Legend */}

        <div className="dashboard-month-legend">

          {SERIES.map((item) => (
            <span key={item.key}>

              <i
                style={{
                  background: item.color,
                }}
              />

              {item.label}

            </span>
          ))}

        </div>

      </div>

      {/* Chart */}

      <div className="dashboard-monthly-chart">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={chartData}
            margin={{
              top: 5,
              right: 5,
              left: -12,
              bottom: 0,
            }}
            barCategoryGap="45%"
          >

            <CartesianGrid
              strokeDasharray="0"
              vertical={false}
              stroke="#eeedf4"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              interval={0}
              minTickGap={0}
              tick={{
                fontSize: 10,
                fontWeight: 600,
                fill: "#11134b",
              }}
              angle={-25}
              textAnchor="end"
              height={55}
              dy={8}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#11134b",
              }}
            />

            <Tooltip
              content={<MonthTooltip />}
              cursor={{
                fill: "rgba(79,70,229,0.05)",
              }}
              wrapperStyle={{
                zIndex: 20,
                outline: "none",
              }}
            />

            {/* Bottom segment */}

            <Bar
              dataKey="assigned"
              stackId="tasks"
              fill="#9460f5"
              barSize={32}
            />

            {/* Middle segment */}

            <Bar
              dataKey="completed"
              stackId="tasks"
              fill="#13bfd0"
              barSize={32}
            />

            {/* Top segment */}

            <Bar
              dataKey="remaining"
              stackId="tasks"
              fill="#5752ee"
              barSize={32}
              radius={[5, 5, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
};

export default MonthlyBarChart;

