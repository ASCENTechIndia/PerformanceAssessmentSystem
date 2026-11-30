import { createPortal } from "react-dom";
import { X, Trash2 } from "lucide-react";

const DeleteConfirmModal = ({ open, taskType, onClose, onConfirm, deleting }) => {
  if (!open || !taskType) return null;

  return createPortal(
    <div className={`ov ${open ? "show" : ""}`}>
      <div className="modal" style={{ maxWidth: "400px" }}>
        <div className="mh" style={{ background: "linear-gradient(120deg,#881337,#e11d48)" }}>
          <button className="x" onClick={onClose}><X size={20} /></button>
          <div className="mt">
            <div className="hic" style={{ background: "rgba(255,255,255,0.2)" }}><Trash2 size={24} /></div>
            <div>
              <h2>Delete Task Type</h2>
              <div className="ms">This action cannot be undone</div>
            </div>
          </div>
        </div>
        <div className="mb" style={{ display: "block", padding: "24px" }}>
          <p style={{ fontSize: "14px", color: "var(--txt)", marginBottom: "16px" }}>
            Are you sure you want to delete <b>{taskType.TASKTYPE_NAME}</b>?
          </p>
          <div className="note" style={{ background: "var(--badL)", borderColor: "var(--bad)", color: "var(--bad)" }}>
            <svg className="i" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <span>Warning: Deleting this task type might affect existing tasks.</span>
          </div>
        </div>
        <div className="mf">
          <div className="acts">
            <button className="btn" onClick={onClose} disabled={deleting}>Cancel</button>
            <button className="btn p" style={{ background: "var(--bad)" }} onClick={onConfirm} disabled={deleting}>
              <Trash2 size={16} /> {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DeleteConfirmModal;