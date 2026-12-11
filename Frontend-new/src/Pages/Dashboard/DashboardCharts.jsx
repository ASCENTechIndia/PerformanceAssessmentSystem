import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

// Tooltip shown when you hover a donut section
const DonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: entry } = payload[0];

  return (
    <div
      style={{
        background: "var(--txt)",
        color: "#fff",
        padding: "7px 12px",
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 8px 20px rgba(17,26,58,.25)",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: entry.dot || entry.fill,
        }}
      />
      {entry.empty
        ? "No tasks"
        : `${name}: ${value} ${value === 1 ? "task" : "tasks"} (${entry.pct}%)`}
    </div>
  );
};

const DonutChart = ({ percentage, color, label, total, completed }) => {
  const pending = Math.max(0, total - completed);

  const data =
    total > 0
      ? [
          { name: "Completed", value: completed, fill: color, pct: percentage },
          {
            name: "Pending",
            value: pending,
            fill: "var(--line)",
            dot: "var(--mut2)",
            pct: 100 - percentage,
          },
        ]
      : [{ name: "No tasks", value: 1, fill: "var(--line)", empty: true }];

  return (
    <div className="card" style={{ padding: "24px", textAlign: "center" }}>
      <h3
        style={{
          fontSize: "14px",
          fontWeight: "800",
          marginBottom: "20px",
          color: "var(--txt)",
        }}
      >
        {label}
      </h3>

      <div
        style={{
          position: "relative",
          width: 150,
          height: 150,
          margin: "0 auto",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={75}
              startAngle={90}
              endAngle={-270}
              stroke="none"
            />
            <Tooltip
              content={<DonutTooltip />}
              wrapperStyle={{ zIndex: 20, outline: "none" }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Centre text (pointer-events none so hover still reaches the chart) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <b style={{ fontSize: "28px", color: "var(--txt)", lineHeight: 1 }}>
            {percentage}%
          </b>
          <div
            style={{ fontSize: "11px", color: "var(--mut)", marginTop: "4px" }}
          >
            Completed
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardCharts = ({ myTaskStats, assignedTaskStats }) => {
  return (
    <div
      className="grid gird-cols-1 md:grid-cols-2"
    >
      <DonutChart
        percentage={myTaskStats.percentage}
        color="var(--pri)"
        label="My Tasks Completion"
        total={myTaskStats.total}
        completed={myTaskStats.completed}
      />
      <DonutChart
        percentage={assignedTaskStats.percentage}
        color="var(--cy)"
        label="Assigned By Me Completion"
        total={assignedTaskStats.total}
        completed={assignedTaskStats.completed}
      />
    </div>
  );
};

export default DashboardCharts;
