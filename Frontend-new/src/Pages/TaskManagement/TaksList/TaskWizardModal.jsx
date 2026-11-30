import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import {
  X,
  FileText,
  CheckCircle2,
  Clock,
  GitBranch,
  User,
  Calendar,
  Save,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

const TaskWizardModal = ({
  open,
  onClose,
  step,
  setStep,
  createdTask,
  onCreate,
//   onAssign,
}) => {
  const { user } = useAuth();
  const { setLoading } = useLoader();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;

  console.log("created Task :", createdTask)

  const [taskTypeOptions, setTaskTypeOptions] = useState([]);
  const [parentTaskOptions, setParentTaskOptions] = useState([]);
  const [assignedToOptions, setAssignedToOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);

  // Step 1 Form
  const createForm = useForm({
    defaultValues: {
      title: "",
      description: "",
      taskType: "",
      expectedDuration: "",
      parent: "",
      hasSubTask: false,
      completionCriteria: "",
      active: true,
    },
    mode: "onBlur",
  });

  // Step 2 Form
  const assignForm = useForm({
    defaultValues: {
      assignedTo: "",
      expectedStart: "",
      expectedCompletion: "",
      status: "103",
      priority: "Medium",
      active: true,
      actionRemark: "",
    },
    mode: "onBlur",
  });

  const hasSubTask = createForm.watch("hasSubTask");
  const expectedStart = assignForm.watch("expectedStart");

  // Fetch Dropdowns
  useEffect(() => {
    if (!open) return;

    const fetchDropdowns = async () => {
      try {
        setLoading(true);
        const [typeRes, parentRes, statusRes] = await Promise.all([
          apiClient.get("/getTaskTypeDropdown"),
          apiClient.get(`/getParentTaskDropdown?userId=${userId}`),
          apiClient.get("/getStatusDropdown"),
        ]);

        if (typeRes.success)
          setTaskTypeOptions(
            typeRes.data.map((d) => ({
              label: d.TASKTYPE_NAME,
              value: String(d.TASKTYPE_ID),
            })),
          );
        if (parentRes.success)
          setParentTaskOptions(
            parentRes.data.map((d) => ({
              label: d.TASK_TITLE,
              value: String(d.TASK_ID),
            })),
          );
        if (statusRes.success)
          setStatusOptions(
            statusRes.data.map((d) => ({
              label: d.STATUSNAME,
              value: d.STATUSID,
            })),
          );
      } catch (err) {
        toast.error("Failed to load form data");
      } finally {
        setLoading(false);
      }
    };

    fetchDropdowns();
  }, [open, userId]);

  // Fetch Assigned To (only when Step 2 opens)
  useEffect(() => {
    if (open && step === 2) {
      const fetchAssignedTo = async () => {
        try {
          const res = await apiClient.get(
            `/getEmpDropdown?reportingId=${userId}&ulbId=${ulbId}&deptId=${deptId}`,
          );
          if (res.success)
            setAssignedToOptions(
              res.data.map((d) => ({
                label: d.EMPLOYEE_NAME,
                value: d.EMPLOYEE_ID,
              })),
            );
        } catch (err) {
          console.error(err);
        }
      };
      fetchAssignedTo();
    }
  }, [open, step, userId, ulbId, deptId]);

  // Auto-calculate expected completion
  useEffect(() => {
    if (expectedStart && createdTask?.expectedDuration) {
      const start = new Date(expectedStart);
      const end = new Date(start);
      end.setDate(end.getDate() + Number(createdTask.expectedDuration));
      assignForm.setValue(
        "expectedCompletion",
        end.toISOString().split("T")[0],
      );
    }
  }, [expectedStart, createdTask, assignForm]);

  // Step 1 Submit
  const handleCreateSubmit = (data) => {
    onCreate(data); // Handled in Parent
  };

  // Step 2 Submit
  const handleAssignSubmit = (data) => {
    onAssign(data); // Handled in Parent
  };

  if (!open) return null;

  return createPortal(
    <div className="ov show">
      <div className="modal">
        {/* ================= STEP 1 ================= */}
        {step === 1 && (
          <form
            className="step show"
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
          >
            <div className="mh">
              <button type="button" className="x" onClick={onClose}>
                <X size={20} />
              </button>
              <div style={{ display: "inline-block" }}>
                <div className="flex gap-2">
                  <div className="hic">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h2>Create Task</h2>
                    <div className="ms">Step 1 of 2 · Create task</div>
                  </div>
                </div>
              </div>
              <div className="steps">
                <div className="st on">
                  <b>1</b>Create task
                </div>
                <div className="sl"></div>
                <div className="st off">
                  <b>2</b>Assign to team
                </div>
              </div>
            </div>

            <div className="mb max-h-[65vh] overflow-y-auto">
              <div
                className={`field full ${createForm.formState.errors.title ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Task Title <i>*</i>
                </label>
                <div className="iwrap">
                  <span className="lic">
                    <FileText size={16} />
                  </span>
                  <input
                    className="input"
                    placeholder="Task Title"
                    {...createForm.register("title", { required: "Required" })}
                  />
                </div>
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {createForm.formState.errors.title?.message}
                </div>
              </div>

              <div
                className={`field full ${createForm.formState.errors.description ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Description <i>*</i>
                </label>
                <textarea
                  className="input"
                  placeholder="Describe what needs to be done..."
                  style={{ minHeight: "96px" }}
                  {...createForm.register("description", {
                    required: "Required",
                  })}
                />
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {createForm.formState.errors.description?.message}
                </div>
              </div>

              <div className="field">
                <label className="lbl">
                  Task Type <i>*</i>
                </label>
                <select
                  className="input"
                  {...createForm.register("taskType", { required: "Required" })}
                >
                  <option value="">Select type…</option>
                  {taskTypeOptions.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {createForm.formState.errors.taskType?.message}
                </div>
              </div>

              <div className="field">
                <label className="lbl">
                  Expected Duration (Days) <i>*</i>
                </label>
                <div className="iwrap">
                  <input
                    className="input"
                    style={{ padding: "0 14px" }}
                    type="number"
                    min={0}
                    placeholder="Enter duration"
                    {...createForm.register("expectedDuration", {
                      required: "Required",
                      valueAsNumber: true,
                      min: 1,
                    })}
                  />
                  <span className="suffix">DAYS</span>
                </div>
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {createForm.formState.errors.expectedDuration?.message}
                </div>
              </div>

              <div className="field">
                <span className="lbl">
                  Has Sub-Task <i>*</i>
                </span>
                <div className="yn">
                  <label>
                    <input
                      type="radio"
                      checked={hasSubTask}
                      onChange={() => createForm.setValue("hasSubTask", true)}
                    />
                    <i></i>Yes
                  </label>
                  <label>
                    <input
                      type="radio"
                      checked={!hasSubTask}
                      onChange={() => createForm.setValue("hasSubTask", false)}
                    />
                    <i></i>No
                  </label>
                </div>
              </div>

              <div className="field">
                <label className="lbl">
                  Parent Task <span className="opt">(optional)</span>
                </label>
                <select
                  className="input"
                  disabled={!hasSubTask}
                  {...createForm.register("parent")}
                >
                  <option value="">Select parent…</option>
                  {parentTaskOptions.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`field full ${createForm.formState.errors.description ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Completion Criteria <span className="opt">(optional)</span>
                </label>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Describe what is the criteria"
                  //   style={{ height: "50px" }}
                  {...createForm.register("completionCriteria")}
                />
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {createForm.formState.errors.description?.message}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="field">
                <span className="lbl">
                  Status <i>*</i>
                </span>
                <Controller
                  name="active"
                  control={createForm.control}
                  defaultValue={false}
                  render={({ field }) => {
                    const isActive = Boolean(field.value);

                    return (
                      <label className={`switch ${isActive ? "" : "off"}`}>
                        <span className="swt">
                          {isActive ? "Active" : "Inactive"}
                        </span>
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                        <span className="tg"></span>
                      </label>
                    );
                  }}
                />
              </div>
            </div>

            <div className="mf">
              <span className="req">
                <b>*</b> Required fields
              </span>
              <div className="acts">
                <button type="button" className="btn" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn p">
                  Create Task ➔
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ================= STEP 2 ================= */}
        {step === 2 && (
          <form
            className="step show"
            onSubmit={assignForm.handleSubmit(handleAssignSubmit)}
          >
            <div className="mh">
              <button type="button" className="x" onClick={onClose}>
                <X size={20} />
              </button>
              <div className="mt">
                <div className="hic">
                  <User size={24} />
                </div>
                <div>
                  <h2>Assign Task</h2>
                  <div className="ms">Step 2 of 2 · Assign to team</div>
                </div>
              </div>
              <div className="steps">
                <div className="st done">
                  <b>
                    <CheckCircle2 size={14} />
                  </b>
                  Create task
                </div>
                <div className="sl done"></div>
                <div className="st on">
                  <b>2</b>Assign to team
                </div>
              </div>
            </div>

            <div className="mb c3">
              <div className="ok full">
                <span className="oi">
                  <CheckCircle2 size={16} />
                </span>
                <span>
                  Task <b>{createdTask?.TASK_ID}</b> created. Now assign it.
                </span>
              </div>

              <div className="tsum full">
                <div className="ti2">
                  <FileText size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: "14.5px" }}>{createdTask?.title}</b>
                  <div className="chips">
                    <span className="chip">
                      <Clock size={12} />{" "}
                      <span>Expected {createdTask?.expectedDuration} days</span>
                    </span>
                    <span className="chip">
                      <GitBranch size={12} />{" "}
                      <span>Parent: {createdTask?.parent ? "Yes" : "No"}</span>
                    </span>
                  </div>
                </div>
                <span className="pill amb">Not assigned</span>
              </div>

              <div className="sec2">ASSIGNMENT DETAILS</div>

              <div
                className={`field ${assignForm.formState.errors.assignedTo ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Assign To <i>*</i>
                </label>
                <select
                  className="input"
                  {...assignForm.register("assignedTo", {
                    required: "Required",
                  })}
                >
                  <option value="">Select employee</option>
                  {assignedToOptions.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </select>
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {assignForm.formState.errors.assignedTo?.message}
                </div>
              </div>

              <div
                className={`field ${assignForm.formState.errors.expectedStart ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Task Start Date <i>*</i>
                </label>
                <input
                  type="date"
                  className="input"
                  {...assignForm.register("expectedStart", {
                    required: "Required",
                  })}
                />
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {assignForm.formState.errors.expectedStart?.message}
                </div>
              </div>

              <div
                className={`field ${assignForm.formState.errors.expectedCompletion ? "invalid" : ""}`}
              >
                <label className="lbl">
                  Task End Date <i>*</i>
                </label>
                <input
                  type="date"
                  className="input"
                  {...assignForm.register("expectedCompletion", {
                    required: "Required",
                  })}
                />
                <div className="em">
                  <AlertTriangle size={14} />{" "}
                  {assignForm.formState.errors.expectedCompletion?.message}
                </div>
              </div>

              <div className="field">
                <label className="lbl">
                  Priority <i>*</i>
                </label>
                <select
                  className="input"
                  {...assignForm.register("priority", { required: "Required" })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mf">
              <span className="req">
                <b>*</b> Required fields
              </span>
              <div className="acts">
                <button type="button" className="btn" onClick={onClose}>
                  Skip for now
                </button>
                <button type="submit" className="btn p">
                  <CheckCircle2 size={16} /> Assign Task
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default TaskWizardModal;
