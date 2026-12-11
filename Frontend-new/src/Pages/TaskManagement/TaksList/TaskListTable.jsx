import { Eye, Pencil, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDurationStyle = (createdAt, expectedDuration, status) => {
  if (!createdAt || expectedDuration == null) return {};

  const createdDate = new Date(createdAt);
  const currentDate = new Date();

  // Normalize dates to avoid time-related differences
  createdDate.setHours(0, 0, 0, 0);
  currentDate.setHours(0, 0, 0, 0);

  const expectedCompletionDate = new Date(createdDate);
  expectedCompletionDate.setDate(
    expectedCompletionDate.getDate() + Number(expectedDuration)
  );

  const remainingDays = Math.ceil(
    (expectedCompletionDate - currentDate) / (1000 * 60 * 60 * 24)
  );

  // if (status === "Completed") {
  //   return {
  //     backgroundColor: "#dcfce7",
  //     color: "#166534",
  //     padding: 8,
  //     borderRadius: "20px"
  //   };
  // }

  if (remainingDays < 0) {
    return {
      backgroundColor: "#ef6969",
      color: "#f2ded2",
      
      padding: 8,
      borderRadius: "20px"
    };
  }

  if (remainingDays <= 2) {
    return {
      backgroundColor: "#fee2e2",
      color: "#b91c1c",
      padding: 8,
      borderRadius: "20px"
    };
  }

  return {
    backgroundColor: "#f0f9f3",
    color: "#040404",
    padding: 8,
    borderRadius: "20px"
  };
};

const TaskListTable = ({ tasks, allowAssign, onView, onAssign, assignedColumnLabel }) => {
  const navigate = useNavigate();

  return (
    <div className="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Task ID</th>
            <th>Task Title</th>
            <th>Task Type</th>
            <th>Duration</th>
            <th>{assignedColumnLabel}</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 ? (
            <tr className="no-rows">
              <td colSpan={7}>No tasks match your filters</td>
            </tr>
          ) : (
            tasks.map((task) => (
              <tr key={task.id} data-row data-id={task.id}>
                <td>
                  <span className="idb">{task.id}</span>
                </td>

                <td className="tt">
                  {task.title}
                </td>

                <td>{task.taskType || "—"}</td>

                <td>
                  <span
                    className="duration-badge"
                    style={getDurationStyle(task.createdAt, task.expectedDuration, task.statusName)}
                  >
                    {task.expectedDuration} days
                  </span>
                </td>

                <td className="js-to">
                  {/* {task.assignTo || (
                    <span style={{ color: "var(--mut)" }}>Unassigned</span>
                  )} */}
                  {assignedColumnLabel === "Assigned By" ? task.assignBy : task.assignTo || (
                    <span style={{ color: "var(--mut)" }}>Unassigned</span>
                  )}
                </td>

                <td>
                  <span
                    className="pill np"
                    style={{
                      backgroundColor: task.bgColor,
                      color: task.foreColor,
                    }}
                  >
                    {task.statusName}
                  </span>
                </td>

                <td>
                  {/* View */}
                  <button
                    className="ab"
                    onClick={() => onView(task)}
                    title="View Details"
                  >
                    <Eye size={16} />
                  </button>

                  {/* Assign — disabled on My Task tab, active on Assigned By Me */}
                  <button
                    className="ab p"
                    disabled={allowAssign}
                    onClick={() => onAssign(task)}
                    title={
                      allowAssign
                        ? "Cannot assign on My Task tab"
                        : "Assign Task"
                    }
                    style={
                      allowAssign
                        ? { opacity: 0.4, cursor: "not-allowed" }
                        : undefined
                    }
                  >
                    <UserPlus size={16} />
                  </button>

                  {/* Edit / Update progress */}
                  <button
                    className="ab p"
                    onClick={() =>
                      navigate("/Task/task-status", { state: { task } })
                    }
                    title="Update Progress"
                  >
                    <Pencil size={16} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TaskListTable;
