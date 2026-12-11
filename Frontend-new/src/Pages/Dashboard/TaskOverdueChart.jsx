import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

// Custom Tooltip for the donuts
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
        zIndex: 100,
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

// Reusable Donut Item Component
const DonutItem = ({ title, total, overdue }) => {
  const overduePct = total > 0 ? Math.round((overdue / total) * 100) : 0;
  const onTrack = Math.max(0, total - overdue);

  const data =
    total > 0
      ? [
          {
            name: "Overdue",
            value: overdue,
            fill: "var(--bad)",
            dot: "var(--bad)",
            pct: overduePct,
          },
          {
            name: "On Track",
            value: onTrack,
            fill: "var(--okL)",
            dot: "var(--ok)",
            pct: 100 - overduePct,
          },
        ]
      : [{ name: "No tasks", value: 1, fill: "var(--okL)", empty: true }];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
      <p style={{ fontSize: "12px", fontWeight: "700", color: "var(--mut)", marginBottom: "8px", textAlign: "center" }}>
        {title}
      </p>
      <div style={{ position: "relative", width: 140, height: 140 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={65}
              startAngle={90}
              endAngle={-270}
              stroke="none"
            />
            <Tooltip
              content={<OverdueTooltip />}
              wrapperStyle={{ zIndex: 20, outline: "none" }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center text */}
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
          <b style={{ fontSize: "22px", color: "var(--bad)", lineHeight: 1 }}>
            {overdue}
          </b>
          <div style={{ fontSize: "10px", color: "var(--mut)", marginTop: "2px" }}>
            Overdue
          </div>
        </div>
      </div>
    </div>
  );
};

const TaskOverdueChart = ({ myTaskStats, assignedTaskStats }) => {
  return (
    <div
      className="card"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: "800", color: "var(--txt)" }}>
          Task Overdue Analysis
        </h3>
        {/* Legend */}
        <div style={{ display: "flex", gap: "16px", fontSize: "11px", fontWeight: "600" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--bad)" }}></span>
            Overdue
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--okL)" }}></span>
            On Track
          </div>
        </div>
      </div>

      {/* Two Donuts Side by Side */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          flex: 1,
          gap: "10px",
        }}
      >
        {/* First Donut: My Tasks */}
        <DonutItem
          title="My Task"
          total={myTaskStats.total}
          overdue={myTaskStats.overdue}
        />
        
        {/* Divider */}
        <div style={{ width: "1px", height: "100px", background: "var(--line)" }} />

        {/* Second Donut: Assigned/Created By Me */}
        <DonutItem
          title="Assigned/Created By Me"
          total={assignedTaskStats.total}
          overdue={assignedTaskStats.overdue}
        />
      </div>
    </div>
  );
};

export default TaskOverdueChart;