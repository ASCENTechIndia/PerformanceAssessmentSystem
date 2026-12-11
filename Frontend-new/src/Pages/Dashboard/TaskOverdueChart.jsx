import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

// Tooltip shown when you hover a donut section
const OverdueTooltip = ({ active, payload }) => {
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

const TaskOverdueChart = ({ overdueData }) => {
  const { total, overdue } = overdueData;
  const overduePercentage = total > 0 ? Math.round((overdue / total) * 100) : 0;
  const onTrack = Math.max(0, total - overdue);

  const data =
    total > 0
      ? [
          {
            name: "Overdue",
            value: overdue,
            fill: "var(--bad)",
            pct: overduePercentage,
          },
          {
            name: "On Track",
            value: onTrack,
            fill: "var(--okL)",
            dot: "var(--ok)",
            pct: 100 - overduePercentage,
          },
        ]
      : [{ name: "No tasks", value: 1, fill: "var(--okL)", empty: true }];

  return (
    <div
      className="card"
      style={{ padding: "24px", display: "flex", flexDirection: "column" }}
    >
      <h3
        style={{
          fontSize: "14px",
          fontWeight: "800",
          marginBottom: "20px",
          color: "var(--txt)",
        }}
      >
        Task Overdue Analysis
      </h3>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
        }}
      >
        <div style={{ position: "relative", width: 150, height: 150 }}>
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
              <Tooltip content={<OverdueTooltip />} wrapperStyle={{ zIndex: 20, outline: "none" }} />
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
            <b style={{ fontSize: "24px", color: "var(--bad)", lineHeight: 1 }}>
              {overdue}
            </b>
            <div
              style={{ fontSize: "11px", color: "var(--mut)", marginTop: "4px" }}
            >
              Overdue
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: "24px" }}>
        <div className="leg">
          <i style={{ background: "var(--bad)" }}></i>
          <span style={{ color: "var(--mut)", fontSize: "12px" }}>
            Overdue Tasks
          </span>
          <b style={{ color: "var(--txt)", fontSize: "13px" }}>{overdue}</b>
        </div>
        <div className="leg">
          <i style={{ background: "var(--ok)" }}></i>
          <span style={{ color: "var(--mut)", fontSize: "12px" }}>
            On Track
          </span>
          <b style={{ color: "var(--txt)", fontSize: "13px" }}>{onTrack}</b>
        </div>
      </div>
    </div>
  );
};

export default TaskOverdueChart;