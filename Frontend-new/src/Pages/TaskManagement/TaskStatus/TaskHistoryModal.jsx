import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Eye,
  Inbox,
  X,
  ClipboardList,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "../../../../apiClient";
import TaskProgressModal from "./TaskProgressModal";

const TaskHistoryModal = ({ open, taskAssignedId, onClose }) => {
  const [listData, setListData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedProgress, setSelectedProgress] = useState(null);

  useEffect(() => {
    if (!open || !taskAssignedId) return;

    const fetchTaskStatusList = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(
          `/getTaskStatusList?taskAssignedId=${taskAssignedId}`,
        );

        if (res.success && res.data) {
          setListData(res.data);
        } else {
          setListData([]);
        }
      } catch (err) {
        toast.error("Failed to load task progress");
      } finally {
        setLoading(false);
      }
    };

    fetchTaskStatusList();
  }, [open, taskAssignedId]);

  if (!open) return null;

  const filteredData = listData.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(item.TASKPROGRESS_ID).toLowerCase().includes(q) ||
      String(item.TASKASSIGNID).toLowerCase().includes(q)
    );
  });

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative"
        style={{ maxWidth: 960 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mh">
          <button
            type="button"
            className="x"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>

          <div className="mt" style={{ display: "inline-block" }}>
            <div className="flex gap-2">
              <div className="hic">
                <ClipboardList size={24} />
              </div>
              <div>
                <h2>Task Progress History</h2>
                <div className="ms">
                  Track all updates and submissions for Task #{taskAssignedId}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
            padding: "12px 20px",
            borderBottom: "1px solid var(--line, #e2e8f0)",
            background: "var(--surf2, #f8fafc)",
            flexShrink: 0,
          }}
        >
          <div
            className="iwrap"
            style={{ position: "relative", flex: "1 1 240px", maxWidth: 380 }}
          >
            <Search
              size={15}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--mut)",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              placeholder="Search by Progress ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
              style={{ paddingLeft: 35, background: "#fff" }}
            />
          </div>
          <span
            style={{
              fontSize: 11.5,
              color: "var(--mut)",
              marginLeft: "auto",
              fontWeight: 600,
            }}
          >
            {filteredData.length} of {listData.length} updates
          </span>
        </div>

        {/* Body */}
        <div className="">
          <div className="w-full">
            <table>
              <thead>
                <tr>
                  <th>Progress ID</th>
                  <th>Action Date</th>
                  <th>Status</th>
                  <th>Action By</th>
                  <th style={{ textAlign: "right" }}>View Details</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="no-rows">
                    <td colSpan={5}>Loading history…</td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr className="no-rows">
                    <td colSpan={5}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 28,
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 12,
                            background: "#f1f5f9",
                            color: "var(--mut)",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Inbox size={22} />
                        </div>
                        <b style={{ fontSize: 13, color: "var(--txt)" }}>
                          No progress found
                        </b>
                        <span style={{ fontSize: 11.5, color: "var(--mut)" }}>
                          This task hasn't been updated yet.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr key={item.TASKPROGRESS_ID}>
                      <td>
                        <span className="idb">#{item.TASKPROGRESS_ID}</span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {formatDate(item.ACTIONDATE)}
                      </td>
                      <td>
                        <span
                          className="pill np"
                          style={{
                            backgroundColor: item.BGCOLOR || "#e2e8f0",
                            color: item.FORECOLOR || "#334155",
                          }}
                        >
                          {item.STATUSNAME}
                        </span>
                      </td>
                      <td>{item.ACTIONBY_USER}</td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="ab p"
                          onClick={() => setSelectedProgress(item)}
                          title="View progress details"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="mf">
          <span className="req">&nbsp;</span>
          <div className="acts">
            <button type="button" className="btn p" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>

      <TaskProgressModal
        open={!!selectedProgress}
        data={selectedProgress}
        onClose={() => setSelectedProgress(null)}
      />
    </div>,
    document.body,
  );
};

export default TaskHistoryModal;
