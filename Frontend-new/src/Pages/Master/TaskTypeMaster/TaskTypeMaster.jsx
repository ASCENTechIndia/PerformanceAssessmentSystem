import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import TaskTypeStats from "./TaskTypeStats";
import TaskTypeFilters from "./TaskTypeFilters";
import TaskTypeTable from "./TaskTypeTable";
import ViewTaskTypeModal from "./ViewTaskTypeModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import apiClient from "../../../../apiClient";

const EMPTY_FILTERS = { name: "", status: "" };

const TaskTypeMaster = () => {
  const navigate = useNavigate();
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const userId = user?.userId;
  const [taskTypes, setTaskTypes] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    return taskTypes.filter((t) => {
      const matchName =
        !filters.name ||
        t.TASKTYPE_NAME?.toLowerCase().includes(filters.name.toLowerCase());

      const matchStatus =
        !filters.status ||
        t.TASKTYPE_ISACTIVE === (filters.status === "Active" ? "Y" : "N");

      return matchName && matchStatus;
    });
  }, [taskTypes, filters]);

  const setFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const clearFilters = () => setFilters(EMPTY_FILTERS);

  const handleView = (taskType) => setViewing(taskType);
  const handleEdit = (taskType) =>
    navigate(`/master/add-task-type`, { state: { taskType } });
  const handleDelete = (taskType) => setDeleting(taskType);

  const confirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      setTaskTypes((prev) =>
        prev.filter((t) => t.TASKTYPE_ID !== deleting.TASKTYPE_ID),
      );
      toast.success(`Task type deleted successfully`);
      setDeleting(null);
    } catch (err) {
      toast.error(err?.message || "Failed to delete task type");
    } finally {
      setIsDeleting(false);
    }
  };

  const fetchTaskTypeTableData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/getTaskTypeList");

      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        setTaskTypes(response.data);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to load Task Types");
      setTaskTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskTypeTableData();
  }, []);

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");

  return (
    <Layout
      title="Task Type Master"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Task Type Master",
      }}
    >
      <div
        className="space-y-4"
        style={{ display: "flex", flexDirection: "column", gap: "20px" }}
      >
        {/* HERO BANNER WITH STATS */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3 2 8l10 5 10-5z" />
                  <path d="m2 13 10 5 10-5" />
                </svg>
              </div>
              <div>
                <div className="crumb">
                  <a href="/dashboard">Home</a> › Master › Task Type Master
                </div>
                <h1>Task Type Master</h1>
                <p>Define the kinds of tasks that can be assigned</p>
              </div>
            </div>
            <div className="hbtn">
              <button
                className="hb w"
                onClick={() => navigate("/master/add-task-type")}
              >
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add Task Type
              </button>
            </div>
          </div>
          {/* Injecting Stat Cards inside Hero */}
          <TaskTypeStats taskTypes={taskTypes} />
        </section>

        {/* FILTERS & TABLE */}
        <TaskTypeFilters
          filters={filters}
          onFilterChange={setFilter}
          onClear={clearFilters}
        />

        <TaskTypeTable
          taskTypes={filtered}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
          onAdd={() => navigate("/master/add-task-type")}
        />

        {/* FOOTER COUNT */}
        <div
          className="foot"
          style={{
            border: "none",
            padding: "0",
            display: "flex",
            alignItems: "center",
          }}
        >
          Showing <b style={{ margin: "0 4px" }}>{filtered.length}</b> of{" "}
          <b style={{ margin: "0 4px" }}>{taskTypes.length}</b> task types
        </div>
      </div>

      <ViewTaskTypeModal
        open={!!viewing}
        taskType={viewing}
        onClose={() => setViewing(null)}
      />

      <DeleteConfirmModal
        open={!!deleting}
        taskType={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        deleting={isDeleting}
      />
    </Layout>
  );
};

export default TaskTypeMaster;
