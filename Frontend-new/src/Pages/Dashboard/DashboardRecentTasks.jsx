import { Link } from "react-router-dom";

const DashboardRecentTasks = ({ tasks }) => {
  return (
    <div className="card">
      <div className="chd bd">
        <h3>Recent Tasks</h3>
        <Link
          to="/task-management/tasks"
          className="lnk"
          style={{ marginLeft: "auto", fontSize: "12px" }}
        >
          View All →
        </Link>
      </div>
      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Title</th>
              <th>Assigned To</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={4} className="no-rows">
                  No recent tasks found
                </td>
              </tr>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <tr key={task.id}>
                  <td>
                    <span className="idb">#{task.id}</span>
                  </td>
                  <td>
                    <div className="tt">
                      <b>{task.title}</b>
                    </div>
                  </td>
                  <td>{task.assignTo || "—"}</td>
                  <td>
                    <span
                      className="pill np"
                      style={{
                        backgroundColor: task.bgColor || "var(--bg)",
                        color: task.foreColor || "var(--mut)",
                      }}
                    >
                      {task.statusName}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DashboardRecentTasks;
