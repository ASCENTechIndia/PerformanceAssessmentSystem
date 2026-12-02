import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  X,
  FileText,
  ClipboardList,
  Save,
  RotateCcw,
  Lock,
} from "lucide-react";
import { useLoader } from "../../../Context/LoaderContext";
import { toast } from "sonner";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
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
  // parentTaskOptions,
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
  const now = new useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const createdOn = currentDateTime.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const createdTime = currentDateTime.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const submit = async (data) => {
    const confirmed = await confirmAction(
      "Are you sure you want to create this task? This action cannot be undone.",
      "Create Task"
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

    if (!watchTaskType) {
      alert("Select Task Type");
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
        className="relative w-full max-w-2xl bg-white rounded-2xl ring-1 ring-slate-200
        shadow-[0_24px_64px_-16px_rgba(15,23,42,0.35)] overflow-hidden"
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400" />

        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div>
              <p
                className="font-bold text-slate-800"
                style={{
                  fontSize: "20px",
                }}
              >
                Create Task{" "}
                <span
                  className="font-medium text-slate-400"
                  style={{
                    fontSize: "15px",
                    marginLeft: 2,
                  }}
                >
                  Step 1 of 2 · Create task
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit(submit)}
          className="px-5 py-4 space-y-4 max-h-[65vh] overflow-y-auto"
        >
          {/* ────── Fancy Task Title ────── */}
          <div>
            <label htmlFor="title" className="pas-label">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <div
                  className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-sky-500
                  text-white flex items-center justify-center shadow-[0_3px_8px_-2px_rgba(59,130,246,0.5)]
                  transition-transform duration-200 group-focus-within:scale-105"
                >
                  <FileText className="w-4 h-4" strokeWidth={2.2} />
                </div>
              </div>
              <input
                id="title"
                type="text"
                placeholder="Task Title"
                className={`w-full pl-16 pr-4 py-3.5 text-[15px] font-semibold text-slate-800
                  bg-gradient-to-br from-white to-blue-50/30 rounded-xl
                  placeholder:text-slate-400 placeholder:font-normal
                  border-2 transition-all duration-200 outline-none
                  ${errors.title
                    ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-400/15"
                    : "border-slate-200 hover:border-blue-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-400/15"
                  }`}
                aria-invalid={!!errors.title}
                autoFocus
                {...register("title", {
                  required: "Task title is required",
                  minLength: { value: 3, message: "At least 3 characters" },
                  maxLength: { value: 120, message: "Max 120 characters" },
                })}
              />
            </div>
            {errors.title && (
              <p className="pas-error">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            {/* <label htmlFor="description" className="pas-label">
              Description <span className="text-rose-500">*</span>
            </label> */}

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

            {/* {errors.description && (
              <p className="pas-error">{errors.description.message}</p>
            )} */}
          </div>

          {/* Row: Task Type + Expected Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="taskType" className="pas-label">
                Task Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="taskType"
                className="pas-input"
                aria-invalid={!!errors.taskType}
                {...register("taskType", { required: "Task type is required" })}
              >
                <option value="">Select task type…</option>
                {taskTypeOptions.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {errors.taskType && (
                <p className="pas-error">{errors.taskType.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="expectedDuration" className="pas-label">
                Expected Duration (in Days)
                <span className="text-rose-500">*</span>
              </label>
              {/* <select
                id="expectedDuration"
                className="pas-input"
                aria-invalid={!!errors.expectedDuration}
                {...register("expectedDuration", {
                  required: "Expected duration is required",
                })}
              >
                <option value="">Select duration…</option>
                {DURATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} {d === 1 ? "day" : "days"}
                  </option>
                ))}
              </select> */}
              <input
                type="number"
                id="expectedDuration"
                className="pas-input"
                placeholder="Enter expected duration"
                min="1"
                step="1"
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

              {errors.expectedDuration && (
                <p className="pas-error">{errors.expectedDuration.message}</p>
              )}
            </div>
          </div>

          {/* Row: Parent Task + Has Sub-Task toggle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="pas-label">
                Has Sub-Task <span className="text-rose-500">*</span>
              </label>
              <Controller
                name="hasSubTask"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    onClick={() => field.onChange(!field.value)}
                    className={`w-full flex items-center justify-between gap-3
                      px-3.5 py-2.5 rounded-xl border transition-all duration-150
                      ${field.value
                        ? "bg-blue-50/60 border-blue-200 hover:bg-blue-50"
                        : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                  >
                    <span
                      className={`text-[13px] font-semibold
                      ${field.value ? "text-blue-800" : "text-slate-700"}`}
                    >
                      {field.value ? "Yes — will have sub-tasks" : "No"}
                    </span>
                    <span
                      className={`relative inline-flex h-5 w-9 items-center rounded-full
                      transition-colors duration-150 flex-shrink-0
                      ${field.value ? "bg-blue-500" : "bg-slate-300"}`}
                    >
                      <span
                        className={`absolute w-3.5 h-3.5 rounded-full bg-white shadow-sm
                        transition-transform duration-200
                        ${field.value ? "translate-x-[19px]" : "translate-x-[3px]"}`}
                      />
                    </span>
                  </button>
                )}
              />
            </div>
            <div>
              <label htmlFor="parent" className="pas-label">
                Parent Task{" "}
                <span className="text-slate-400 normal-case font-normal">
                  (optional)
                </span>
              </label>
              <select
                id="parent"
                className={`pas-input ${hasSubTask ? "" : "cursor-not-allowed"}`}
                {...register("parent")}
                disabled={!hasSubTask}
              >
                <option value="">None (top-level)</option>
                {parentTaskOptions.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Completion Criteria */}
          <div>
            <SpeechToTextTextarea
              id="completionCriteria"
              label="Completion Criteria (optional)"
              rows={2}
              placeholder="What defines a completed task? Any must-have deliverables…"
              language="en-IN"
              className="pas-input resize-none"
              error={errors.completionCriteria?.message}
              register={register}
              maxLength={{
                value: 500,
                message: "Max 500 characters",
              }}
            />
          </div>

          {/* Auto-filled meta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 ring-1 ring-slate-200">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Lock className="w-3 h-3 text-slate-400" />
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  Created By
                </p>
              </div>
              <p className="text-[12.5px] font-semibold text-slate-800">
                {userName}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Lock className="w-3 h-3 text-slate-400" />
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  Created Date &amp; Time
                </p>
              </div>
              <p className="text-[12.5px] font-semibold text-slate-800">
                {createdOn} · {createdTime}
              </p>
            </div>
          </div>

          {/* Status toggle */}
          <div>
            <label className="pas-label">
              Status <span className="text-rose-500">*</span>
            </label>
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={`w-full flex items-center justify-between gap-3
                    px-3.5 py-2.5 rounded-xl border transition-all duration-150
                    ${field.value
                      ? "bg-blue-50/60 border-blue-200 hover:bg-blue-50"
                      : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                >
                  <span
                    className={`text-[13px] font-semibold
                    ${field.value ? "text-blue-800" : "text-slate-700"}`}
                  >
                    {field.value ? "Active" : "Inactive"}
                  </span>
                  <span
                    className={`relative inline-flex h-5 w-9 items-center rounded-full
                    transition-colors duration-150
                    ${field.value ? "bg-blue-500" : "bg-slate-300"}`}
                  >
                    <span
                      className={`absolute w-3.5 h-3.5 rounded-full bg-white shadow-sm
                      transition-transform duration-200
                      ${field.value ? "translate-x-[19px]" : "translate-x-[3px]"}`}
                    />
                  </span>
                </button>
              )}
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/60">
          <button
            onClick={onClose}
            className="reset-btn"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={() => reset()}
            className="reset-btn"
            disabled={isSubmitting}
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2.2} />
            Reset
          </button>
          <button
            onClick={handleSubmit(submit)}
            disabled={isSubmitting}
            className="submit-btn disabled:opacity-50"
          >
            <Save className="w-4 h-4" strokeWidth={2.2} />
            {isSubmitting ? "Creating…" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateTaskModal;
