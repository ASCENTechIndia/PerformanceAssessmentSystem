import { createPortal } from "react-dom";
import { X, ClipboardList } from "lucide-react";

const ViewTaskTypeModal = ({ open, taskType, onClose }) => {
  if (!open || !taskType) return null;

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return createPortal(
    <div className={`ov ${open ? "show" : ""}`} onClick={onClose}>
      <div className="modal" style={{ maxWidth: "500px" }}>
        <div className="mh">
          <button className="x" onClick={onClose}>
            <X size={20} />
          </button>
          <div className="" style={{ display: "inline-block" }}>
            <div className="flex gap-2">
              <div className="hic">
                <ClipboardList size={24} />
              </div>
              <div>
                <h2>Task Type Details</h2>
                <div className="ms">Read-only overview</div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="mb"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            padding: "24px",
          }}
        >
          <div>
            <div className="lbl">Task Type Name</div>
            <div style={{ fontSize: "15px", fontWeight: 600 }}>
              {taskType.TASKTYPE_NAME}
            </div>
          </div>
          <div>
            <div className="lbl">Status</div>
            <span
              className={`pill ${taskType.TASKTYPE_ISACTIVE === "Y" ? "grn" : "gry"}`}
            >
              {taskType.TASKTYPE_ISACTIVE === "Y" ? "Active" : "Inactive"}
            </span>
          </div>
          <div>
            <div className="lbl">Description</div>
            <div
              style={{
                fontSize: "14px",
                color: "var(--mut)",
                background: "#fafbff",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid var(--line)",
              }}
            >
              {taskType.TASKTYPE_DESC || "No description provided."}
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
              borderTop: "1px solid var(--line)",
              paddingTop: "16px",
            }}
          >
            <div>
              <div className="lbl">Created By</div>
              <div style={{ fontSize: "14px" }}>
                {taskType.TASKTYPE_INSBY || "—"}
              </div>
            </div>
            <div>
              <div className="lbl">Created Date</div>
              <div style={{ fontSize: "14px" }}>
                {formatDate(taskType.TASKTYPE_INSDT)}
              </div>
            </div>
          </div>
        </div>
        <div className="mf">
          <div className="acts">
            <button className="btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ViewTaskTypeModal;
