const MonthlyBarChart = ({ monthlyData }) => {
  const maxVal = Math.max(
    ...monthlyData.flatMap((d) => [d.total, d.completed]),
    10,
  );

  return (
    <div className="card" style={{ padding: "24px", height: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <h3
          style={{ fontSize: "14px", fontWeight: "800", color: "var(--txt)" }}
        >
          Monthly Task Overview
        </h3>

        {/* Chart Legend */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "11px",
            fontWeight: "600",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "2px",
                background: "var(--pri)",
              }}
            ></span>
            Total
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "2px",
                background: "var(--cy)",
              }}
            ></span>
            Completed
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div style={{ position: "relative", height: "220px" }}>
        {/* Background Grid Lines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            pointerEvents: "none",
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{ borderTop: "1px dashed var(--line)", width: "100%" }}
            ></div>
          ))}
        </div>

        {/* Bars */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            height: "100%",
            gap: "10px",
            position: "relative",
            zIndex: 1,
            paddingBottom: "24px",
          }}
        >
          {monthlyData.map((data, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
                height: "100%",
                justifyContent: "flex-end",
                gap: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "4px",
                  height: "100%",
                  width: "100%",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                {/* Total Bar */}
                <div
                  className="bar-wrapper"
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "flex-end",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "-30px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "var(--pri)",
                      color: "#fff",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "11px",
                      fontWeight: "600",
                      whiteSpace: "nowrap",
                      opacity: 0,
                      pointerEvents: "none",
                      transition: "opacity 0.2s ease",
                      zIndex: 10,
                    }}
                    className="bar-tooltip"
                  >
                    Total: {data.total}
                  </div>
                  <div
                    style={{
                      width: "16px",
                      height: `${(data.total / maxVal) * 100}%`,
                      background: "var(--pri)",
                      borderRadius: "4px 4px 0 0",
                      transition: "height 0.3s ease, opacity 0.2s ease",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
                    onMouseLeave={(e) => (e.target.style.opacity = "1")}
                  />
                </div>

                {/* Completed Bar */}
                <div
                  className="bar-wrapper"
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "flex-end",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "-30px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "var(--cy)",
                      color: "#fff",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "11px",
                      fontWeight: "600",
                      whiteSpace: "nowrap",
                      opacity: 0,
                      pointerEvents: "none",
                      transition: "opacity 0.2s ease",
                      zIndex: 10,
                    }}
                    className="bar-tooltip"
                  >
                    Completed: {data.completed}
                  </div>
                  <div
                    style={{
                      width: "16px",
                      height: `${(data.completed / maxVal) * 100}%`,
                      background: "var(--cy)",
                      borderRadius: "4px 4px 0 0",
                      transition: "height 0.3s ease, opacity 0.2s ease",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
                    onMouseLeave={(e) => (e.target.style.opacity = "1")}
                  />
                </div>
              </div>

              {/* X-Axis Label */}
              <span
                style={{
                  fontSize: "11px",
                  color: "var(--mut)",
                  fontWeight: "600",
                  position: "absolute",
                  bottom: "0",
                }}
              >
                {data.month}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hover Tooltip CSS */}
      <style>
        {`
          .bar-wrapper:hover .bar-tooltip { opacity: 1 !important; }
        `}
      </style>
    </div>
  );
};

export default MonthlyBarChart;
