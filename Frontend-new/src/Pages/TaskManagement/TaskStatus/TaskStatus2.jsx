import { useState, useEffect } from "react";
import { Inbox, Search, ClipboardList, Eye, Activity } from "lucide-react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";
import TaskHistoryModal from "./TaskHistoryModal";
import TaskHierarchyModal from "./TaskHierarchyModal";
import { useAuth } from "../../../Context/AuthContext";
import { useAlert } from "../../../Context/AlertContext";

const TaskStatus2 = () => {
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const userId = user?.userId;
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const { showAlert } = useAlert();

  // State for the Progress History Modal and hierarchy modal
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [selectedHierarchyId, setSelectedHierarchyId] = useState(null);

  useEffect(() => {
    const fetchTaskAssignList = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get(
          `/getTaskAssignList?userId=${userId}`,
        );
        if (response.success && Array.isArray(response.data)) {
          setTasks(response.data);
        } else {
          setTasks([]);
        }
      } catch (err) {
        console.error(err);
        await showAlert(err.message || "Failed to load assigned tasks", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchTaskAssignList();
  }, [setLoading]);

  const filteredTasks = tasks.filter((task) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(task.TASK_ID).toLowerCase().includes(q) ||
      String(task.TASK_TITLE).toLowerCase().includes(q)
    );
  });

  const formatDate = (isoString) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Layout
      title="Assigned Tasks"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Assigned Tasks",
      }}
    >
      {/* ────────── HERO ────────── */}
      <section className="hero">
        <div className="hrow">
          <div className="ttl">
            <div className="hic">
              <ClipboardList className="i" size={22} />
            </div>
            <div>
              <div className="crumb">
                <a href="/dashboard">Home</a> › Task Management › Assigned Tasks
              </div>
              <h1>Assigned Tasks</h1>
              <p>
                View progress history and how each task was assigned and
                sub-divided
              </p>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div
          style={{
            display: "flex",
            gap: 16,
            marginTop: 22,
            flexWrap: "wrap",
          }}
        >
          <div className="k" style={{ flex: "0 0 220px" }}>
            <div className="ki k-ind">
              <ClipboardList className="i" size={18} />
            </div>
            <div>
              <div className="l">Total Tasks</div>
              <div className="v" style={{ fontSize: 26 }}>
                {tasks.length}
              </div>
            </div>
          </div>
          <div className="k" style={{ flex: "1 1 240px" }}>
            <div className="ki k-vio">
              <Activity className="i" size={18} />
            </div>
            <div>
              <div className="l">Showing</div>
              <div className="v" style={{ fontSize: 22 }}>
                {filteredTasks.length} of {tasks.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────── LIST CARD ────────── */}
      <div className="card" style={{ marginTop: 20 }}>
        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
            padding: "14px 20px",
            borderBottom: "1px solid var(--line, #e2e8f0)",
          }}
        >
          <div
            className="iwrap"
            style={{ position: "relative", flex: "1 1 260px", maxWidth: 420 }}
          >
            <Search
              size={15}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--mut, #64748b)",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              placeholder="Search by Task ID or Title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
              style={{ paddingLeft: 35 }}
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
            {filteredTasks.length} of {tasks.length}
          </span>
        </div>

        {/* Table */}
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ width: 100 }}>Task ID</th>
                <th>Task Title</th>
                <th style={{ textAlign: "center" }}>Expected Days</th>
                <th>Assigned Date</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length === 0 ? (
                <tr className="no-rows">
                  <td colSpan={6}>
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
                        No tasks found
                      </b>
                      <span style={{ fontSize: 11.5, color: "var(--mut)" }}>
                        Try clearing the search or check back later.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr key={task.TASK_ID}>
                    <td>
                      <span className="idb">{task.TASK_ID}</span>
                    </td>
                    <td className="tt">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          minWidth: 0,
                        }}
                      >
                        <ClipboardList
                          size={15}
                          style={{ color: "var(--mut)", flexShrink: 0 }}
                        />
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: 340,
                          }}
                          title={task.TASK_TITLE}
                        >
                          {task.TASK_TITLE}
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                      {task.EXCEPCTEDDAYS} days
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {formatDate(task.INSDT)}
                    </td>
                    <td>
                      <span
                        className="pill np"
                        style={{
                          backgroundColor: task.BGCOLOR || "#e2e8f0",
                          color: task.FORECOLOR || "#334155",
                        }}
                      >
                        {task.STATUSNAME}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 8,
                        }}
                      >
                        <button
                          type="button"
                          className="ab"
                          onClick={() => setSelectedTaskId(task.TASK_ID)}
                          title="View Progress History"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          className="ab p"
                          onClick={() => setSelectedHierarchyId(task.TASK_ID)}
                          title="View Hierarchy"
                          style={{ background: "#eef2ff", color: "#4338ca" }}
                        >
                          <Activity size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task History Modal (Popup) */}
      <TaskHistoryModal
        open={!!selectedTaskId}
        taskAssignedId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />

      {/* Task Hierarchy Modal */}
      <TaskHierarchyModal
        open={!!selectedHierarchyId}
        taskId={selectedHierarchyId}
        onClose={() => setSelectedHierarchyId(null)}
      />
    </Layout>
  );
};

export default TaskStatus2;
