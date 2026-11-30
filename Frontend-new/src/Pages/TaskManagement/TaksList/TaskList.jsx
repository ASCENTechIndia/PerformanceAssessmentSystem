import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import TaskListStats from "./TaskListStats";
import TaskListFilters from "./TaskListFilters";
import TaskTabs from "./TaskTabs";
import TaskListTable from "./TaskListTable";
import CreateTaskModal from "./CreateTaskModal";
import AssignTaskModal from "./AssignTaskModal";
import ViewTaskModal from "./ViewTaskModal";
import { useAuth } from "../../../Context/AuthContext";
import apiClient from "../../../../apiClient";
import { useLoader } from "../../../Context/LoaderContext";

const mapApiRow = (row) => ({
  id: row.TASK_ID || "",
  rawId: Number(row.TASK_ID),
  title: row.TASK_TITLE || "",
  expectedDuration: Number(row.EXCEPCTEDDAYS ?? 0),
  parent: row.PARENTID || "",
  createdAt: row.INSDT,
  active: String(row.ISACTIVE).toUpperCase() === "Y",
  taskType: row.TASKTYPE_NAME || null,
  taskTypeCode: row.TASKTYPE || "",
  assignedTo: null,
  hasSubTask: false,
  bgColor: row.BGCOLOR || "#e2e8f0",
  foreColor: row.FORECOLOR || "#334155",
  statusName: row.STATUSNAME || "",
  statusId: row.STATUSID,
  description: row.DESCRIPTION || "",
  completionCriteria: row.COMPLETE_CRITERIA || "",
  taskTypeId: row.TASKTYPE_ID,
  assignTo: row.ASSIGNTO_ENGNAME || "",
  assignBy: row.CREATEBY_ENGNAME || "",
  taskAssignId: row.ASSIGNMENT_ID ?? "",
});

const EMPTY_FILTERS = { search: "", taskType: "", parentTask: "", status: "" };

function formatDateToAPI(dateString) {
  if (!dateString) return;
  const [year, month, day] = dateString.split("-");
  const monthMap = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "May",
    "06": "Jun",
    "07": "Jul",
    "08": "Aug",
    "09": "Sep",
    10: "Oct",
    11: "Nov",
    12: "Dec",
  };
  return `${day}-${monthMap[month]}-${year}`;
}

const TaskList = () => {
  const { user } = useAuth();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;
  const { setLoading } = useLoader();

  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [activeTab, setActiveTab] = useState("my-task");
  const [files, setFiles] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [viewingTask, setViewingTask] = useState(null);

  /* ── STEP 1 MODAL ── */
  const [createOpen, setCreateOpen] = useState(false);
  /* ── STEP 2 MODAL (holds the task to be assigned) ── */
  const [assigningTask, setAssigningTask] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const fetchTasks = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/getTaskList?userId=${userId}`);
      if (res?.success && Array.isArray(res.data)) {
        setTasks(res.data.map(mapApiRow));
      } else {
        setTasks([]);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // File Handlers
  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than or equal to 5 MB");
      e.target.value = "";
      return;
    }

    setFiles([selected]);
    e.target.value = ""; // Allow selecting same file again
  };

  const fetchStatusDropdown = async () => {
    try {
      const response = await apiClient.get("/getStatusDropdown");
      if (response.success && Array.isArray(response.data)) {
        setStatusOptions(
          response.data.map((item) => ({
            label: item.STATUSNAME,
            value: item.STATUSNAME,
          })),
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchStatusDropdown();
  }, []);

  const filteredByFilters = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchSearch =
        !q ||
        String(t.id).toLowerCase().includes(q) ||
        String(t.title).toLowerCase().includes(q);
      const matchType = !filters.taskType || t.taskType === filters.taskType;
      const matchParent =
        !filters.parentTask || t.parent === filters.parentTask;
      const matchStatus = !filters.status || filters.status === t.statusName;
      return matchSearch && matchType && matchParent && matchStatus;
    });
  }, [tasks, filters]);

  const filteredByTab = useMemo(() => {
    switch (activeTab) {
      case "my-task":
        return filteredByFilters.filter((t) => t.taskTypeCode !== "C");
      case "assigned-by-me":
        return filteredByFilters.filter((t) => t.taskTypeCode !== "A");
      default:
        return filteredByFilters;
    }
  }, [filteredByFilters, activeTab]);

  const tabCounts = useMemo(
    () => ({
      "my-task": filteredByFilters.filter((t) => t.taskTypeCode !== "C").length,
      "assigned-by-me": filteredByFilters.filter((t) => t.taskTypeCode !== "A")
        .length,
    }),
    [filteredByFilters],
  );

  /* ─────────────────────────────────────────
   * STEP 1 SUBMIT  →  then open STEP 2 modal
   * ───────────────────────────────────────── */
  const handleCreateTask = async (data) => {
    const newTask = {
      IN_MODE: 1,
      IN_TASK_ID: null,
      IN_TASKTYPE_ID: Number(data.taskType),
      IN_TASK_TITLE: data.title,
      IN_TASK_DESCRIPTION: data.description,
      IN_TASK_COMPLETIONCRITERIA: data.completionCriteria,
      IN_TASK_EXCEPCTEDDAYS: Number(data.expectedDuration),
      IN_TASK_PARENTID: data.parent ? Number(data.parent) : 0,
      IN_TASK_ISACTIVE: data.active ? "Y" : "N",
      IN_USERID: userId,
    };

    console.log("payoad :", newTask);
    try {
      setLoading(true);
      const response = await apiClient.post("/AOPT_TASK_INSUPD", newTask);
      console.log("submit reponse :", response);

      if (response.success && Number(response.errorCode) === 9999) {
        toast.success("Task Created Successfully");

        /* Extract newly created task ID — try all common response shapes */
        const newTaskId =
          response.taskId ??
          response.TASK_ID ??
          response.data?.TASK_ID ??
          response.data?.taskId ??
          null;

        /* Close STEP 1, open STEP 2 with the created task */
        setCreateOpen(false);
        setAssigningTask({
          ...data,
          id: newTaskId,
          TASK_ID: newTaskId, // AssignTaskModal reads task.id
          priority: "Medium",
          assignedTo: null,
        });

        /* Refresh the list right away so the unassigned task is visible
           even if the user clicks "Skip for now" */
        fetchTasks();
      } else {
        toast.error(response.errorMessage || "Failed to create task");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = (task) => setAssigningTask(task);

  /* Called on AssignTaskModal close — covers BOTH skip and success paths */
  const closeAssignModal = () => {
    setAssigningTask(null);
    fetchTasks();
  };

  const taskTypeOptions = useMemo(
    () => [...new Set(tasks.map((t) => t.taskType).filter(Boolean))].sort(),
    [tasks],
  );
  const hasActiveFilters = Object.values(filters).some((v) => v !== "");

  return (
    <Layout title="Task List">
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* HERO BANNER */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <svg
                  className="i"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="9" y="3" width="6" height="5" rx="1.5" />
                  <rect x="3" y="16" width="6" height="5" rx="1.5" />
                  <rect x="15" y="16" width="6" height="5" rx="1.5" />
                  <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Task Management › Task List
                </div>
                <h1>Task List</h1>
                <p>Create tasks and assign them down the hierarchy</p>
              </div>
            </div>
            <div className="hbtn">
              <button className="hb w" onClick={() => setCreateOpen(true)}>
                + Create Task
              </button>
            </div>
          </div>
          <TaskListStats tasks={tasks} />
        </section>

        <TaskListFilters
          filters={filters}
          onFilterChange={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onClear={() => setFilters(EMPTY_FILTERS)}
          taskTypes={taskTypeOptions}
          statusOptions={statusOptions}
          onCreate={() => setCreateOpen(true)}
        />

        <div className="card">
          <TaskTabs
            counts={tabCounts}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
          {tasks?.length > 0 && (
            <TaskListTable
              tasks={filteredByTab}
              onAssign={handleAssign}
              allowAssign={activeTab === "my-task"}
              onView={(task) => setViewingTask(task)}
            />
          )}
        </div>

        {hasActiveFilters && (
          <p className="text-[11.5px] text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredByTab.length}
            </span>{" "}
            of {tasks.length} tasks · filtered
          </p>
        )}
      </div>

      {/* ──────── STEP 1 : CREATE TASK ──────── */}
      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateTask}
        createdBy="Shri Kumar"
        nextTaskId={`T-${String(tasks.length + 1).padStart(3, "0")}`}
      />

      {/* ──────── STEP 2 : ASSIGN TASK ──────── */}
      <AssignTaskModal
        open={!!assigningTask}
        onClose={closeAssignModal}
        task={assigningTask}
        onAssign={closeAssignModal}
      />

      <ViewTaskModal
        open={!!viewingTask}
        task={viewingTask}
        onClose={() => setViewingTask(null)}
      />
    </Layout>
  );
};

export default TaskList;
