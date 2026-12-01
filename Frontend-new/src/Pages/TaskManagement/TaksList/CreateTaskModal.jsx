import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { X, FileText, Save, RotateCcw, AlertTriangle } from "lucide-react";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import { useConfirmation } from "../../../Context/ConfirmationContext";
import SpeechToTextTextarea from "../../../Components/SpeechToTextarea/SpeechToTextarea";

const TASK_TYPE_OPTIONS = [
  "Inspection",
  "Audit",
  "Review",
  "Report",
  "Site Visit",
];
const DURATION_OPTIONS = [1, 3, 7, 15, 30, 60, 90];

const CreateTaskModal = ({
  open,
  onClose,
  onSubmit,
  createdBy = "Shri Kumar",
  nextTaskId = "T-NEW",
}) => {
  const { setLoading } = useLoader();
  const { confirmAction } = useConfirmation();
  const { user } = useAuth();
  const userName = user?.username;
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const [taskTypeOptions, setTaskTypeOptions] = useState([]);
  const [parentTaskOptions, setParentTaskOptions] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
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

  const hasSubTask = watch("hasSubTask");
  const watchTaskType = watch("taskType");

  useEffect(() => {
    if (open) {
      reset({
        title: "",
        description: "",
        taskType: "",
        expectedDuration: "",
        parent: "",
        hasSubTask: false,
        completionCriteria: "",
        active: true,
      });
    }
  }, [open, reset]);

  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const submit = async (data) => {
    const confirmed = await confirmAction(
      "Are you sure you want to create this task? This action cannot be undone.",
      "Create Task",
    );
    if (!confirmed) return;

    await new Promise((r) => setTimeout(r, 400));
    onSubmit({
      ...data,
      userName,
      createdAt: currentDateTime.toISOString(),
    });
  };

  const fetchTaskTypeDropdown = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/getTaskTypeDropdown");
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: item.TASKTYPE_NAME,
          value: String(item.TASKTYPE_ID),
        }));
        setTaskTypeOptions(formatted);
      } else {
        setTaskTypeOptions([]);
      }
    } catch (err) {
      setTaskTypeOptions([]);
      console.error(err);
      toast.error(err.message || "Failed to fetch task types");
    } finally {
      setLoading(false);
    }
  };

  const fetchParentTaskDropdown = async () => {
    if (!userId) {
      alert("User Id is not set, please login and try again");
      return;
    }
    try {
      setLoading(true);
      const response = await apiClient.get(
        `/getParentTaskDropdown?userId=${userId}&taskTypeId=${encodeURIComponent(watchTaskType)}`,
      );
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: item.TASK_TITLE,
          value: String(item.TASK_ID),
        }));
        setParentTaskOptions(formatted);
      } else {
        setParentTaskOptions([]);
      }
    } catch (err) {
      setParentTaskOptions([]);
      console.error(err);
      toast.error(err.message || "Failed to fetch parent tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskTypeDropdown();
    // fetchParentTaskDropdown();
  }, []);

  useEffect(() => {
    if (!hasSubTask) {
      setValue("parent", "");
    }
  }, [hasSubTask, setValue]);

  useEffect(() => {
    if (hasSubTask && watchTaskType) {
      fetchParentTaskDropdown();
    }
  }, [hasSubTask, watchTaskType])

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative"
        style={{ maxWidth: 680 }}
        onClick={(e) => e.stopPropagation()}
      >
        <form className="step show" onSubmit={handleSubmit(submit)} noValidate>
          {/* ────── Header ────── */}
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

          {/* ────── Body ────── */}
          <div className="mb max-h-[65vh] overflow-y-auto">
            {/* Task Title */}
            <div className={`field full ${errors.title ? "invalid" : ""}`}>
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
                  autoFocus
                  {...register("title", {
                    required: "Task title is required",
                    minLength: { value: 3, message: "At least 3 characters" },
                    maxLength: { value: 120, message: "Max 120 characters" },
                  })}
                />
              </div>
              <div className="em">
                <AlertTriangle size={14} /> {errors.title?.message}
              </div>
            </div>

            {/* Description */}
            <div
              className={`field full ${errors.description ? "invalid" : ""}`}
            >
              <SpeechToTextTextarea
                id="description"
                label="Description"
                rows={3}
                placeholder="Describe what needs to be done, scope, expected outcome..."
                language="en-IN"
                error={errors.description?.message}
                register={register}
                required="Description is required"
                minLength={{
                  value: 20,
                  message: "At least 20 characters",
                }}
                maxLength={{
                  value: 1000,
                  message: "Description should be of 1000 characters",
                }}
              />
            </div>

            {/* Task Type */}
            <div className={`field ${errors.taskType ? "invalid" : ""}`}>
              <label className="lbl">
                Task Type <i>*</i>
              </label>
              <select
                className="input"
                {...register("taskType", {
                  required: "Task type is required",
                })}
              >
                <option value="">Select type…</option>
                {taskTypeOptions.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <div className="em">
                <AlertTriangle size={14} /> {errors.taskType?.message}
              </div>
            </div>

            {/* Expected Duration */}
            <div
              className={`field ${errors.expectedDuration ? "invalid" : ""}`}
            >
              <label className="lbl">
                Expected Duration (Days) <i>*</i>
              </label>
              <div className="iwrap">
                <input
                  className="input"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Enter duration"
                  style={{ paddingLeft: 14 }}
                  onKeyDown={(e) => {
                    if (["+", "-", "e", "E", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  {...register("expectedDuration", {
                    required: "Expected duration is required",
                    valueAsNumber: true,
                    min: {
                      value: 1,
                      message: "Expected duration must be greater than 0",
                    },
                    validate: (value) =>
                      Number.isInteger(value) ||
                      "Please enter a valid whole number",
                  })}
                />
                <span className="suffix">DAYS</span>
              </div>
              <div className="em">
                <AlertTriangle size={14} /> {errors.expectedDuration?.message}
              </div>
            </div>

            {/* Has Sub-Task */}
            <div className="field">
              <span className="lbl">
                Has Sub-Task <i>*</i>
              </span>
              <Controller
                name="hasSubTask"
                control={control}
                render={({ field }) => (
                  <div className="yn">
                    <label>
                      <input
                        type="radio"
                        checked={!!field.value}
                        onChange={() => field.onChange(true)}
                      />
                      <i></i>Yes
                    </label>
                    <label>
                      <input
                        type="radio"
                        checked={!field.value}
                        onChange={() => field.onChange(false)}
                      />
                      <i></i>No
                    </label>
                  </div>
                )}
              />
            </div>

            {/* Parent Task */}
            <div className="field">
              <label className="lbl">
                Parent Task <span className="opt">(optional)</span>
              </label>
              <select
                className="input"
                disabled={!hasSubTask}
                {...register("parent")}
              >
                <option value="">Select parent…</option>
                {parentTaskOptions.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Completion Criteria */}
            <div className="field full">
              <SpeechToTextTextarea
                id="completionCriteria"
                label="Completion Criteria (optional)"
                rows={2}
                placeholder="Describe what is the criteria"
                language="en-IN"
                error={errors.completionCriteria?.message}
                register={register}
                maxLength={{ value: 500, message: "Max 500 characters" }}
              />
            </div>

            {/* Status toggle */}
            <div className="field">
              <span className="lbl">
                Status <i>*</i>
              </span>
              <Controller
                name="active"
                control={control}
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

          {/* ────── Footer ────── */}
          <div className="mf">
            <span className="req">
              <b>*</b> Required fields
            </span>
            <div className="acts">
              <button
                type="button"
                className="btn"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => reset()}
                disabled={isSubmitting}
              >
                <RotateCcw size={16} />
                Reset
              </button>
              <button type="submit" className="btn p" disabled={isSubmitting}>
                <Save size={16} />
                {isSubmitting ? "Creating…" : "Create Task"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
