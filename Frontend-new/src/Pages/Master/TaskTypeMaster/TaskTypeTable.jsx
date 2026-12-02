import { Eye, Pencil, Trash2, Plus, RotateCcw } from "lucide-react";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TaskTypeTable = ({
  taskTypes,
  onView,
  onEdit,
  onDelete,
  hasActiveFilters,
  onClearFilters,
  onAdd,
}) => {
  return (
    <div className="card">
      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ paddingLeft: "20px" }}>Sr. No</th>
              <th>Task Type</th>
              <th>Description</th>
              <th>Status</th>
              <th>Created By</th>
              <th>Created Date</th>
              <th style={{ textAlign: "right", paddingRight: "20px" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {taskTypes.length > 0 &&
              taskTypes.map((t, idx) => {
                const isActive = t.TASKTYPE_ISACTIVE === "Y";
                return (
                  <tr key={t.TASKTYPE_ID}>
                    <td style={{ paddingLeft: "20px" }} className="sr">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <div className="tt">
                        <b>{t.TASKTYPE_NAME}</b>
                      </div>
                    </td>
                    <td style={{ whiteSpace: "normal", maxWidth: "350px" }}>
                      {t.TASKTYPE_DESC || "—"}
                    </td>
                    <td>
                      <span className={`pill ${isActive ? "grn" : "gry"}`}>
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{t.TASKTYPE_INSBY || "—"}</td>
                    <td>{formatDate(t.TASKTYPE_INSDT)}</td>
                    <td style={{ textAlign: "right", paddingRight: "20px" }}>
                      <button
                        className="ab"
                        onClick={() => onView(t)}
                        title="View"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="ab"
                        onClick={() => onEdit(t)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* CONDITIONAL EMPTY STATE FROM HTML */}
      {taskTypes.length === 0 && (
        <div className="empty">
          <div className="ill">
            <i></i>
            <b>
              <Plus className="i" />
            </b>
          </div>
          <h4>
            {hasActiveFilters
              ? "No task types match your filters"
              : "No task types created yet"}
          </h4>
          <p>
            {hasActiveFilters
              ? "Try clearing filters or changing the search terms, or create your first task type."
              : "Get started by creating your first task type to organize your work."}
          </p>
          <div className="acts">
            {hasActiveFilters && (
              <button className="btn" type="button" onClick={onClearFilters}>
                <RotateCcw className="i" />
                Clear filters
              </button>
            )}
            <button className="btn p" onClick={onAdd}>
              <Plus className="i" />
              Add Task Type
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskTypeTable;
