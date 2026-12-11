const DonutChart = ({ percentage, color, label }) => {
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

      {/* Using conic-gradient for the Donut */}
      <div
        className="donut"
        style={{
          background: `conic-gradient(${color} ${percentage}%, var(--line) 0)`,
        }}
      >
        <div>
          <b style={{ fontSize: "28px", color: "var(--txt)" }}>{percentage}%</b>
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
      className="grid r2"
      style={{ gridTemplateColumns: "1fr 1fr", gap: "20px" }}
    >
      <DonutChart
        percentage={myTaskStats.percentage}
        color="var(--pri)"
        label="My Tasks Completion Rate"
      />
      <DonutChart
        percentage={assignedTaskStats.percentage}
        color="var(--cy)"
        label="Assigned By Me Completion Rate"
      />
    </div>
  );
};

export default DashboardCharts;
