import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  CheckCircle2,
  X,
  Check,
  UploadCloud,
  FileText,
  Trash2,
  AlertTriangle,
  Clock,
  GitBranch,
} from "lucide-react";
import apiClient from "../../../../apiClient";
import { toast } from "sonner";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import { useConfirmation } from "../../../Context/ConfirmationContext";
import { useAlert } from "../../../Context/AlertContext";

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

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

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const formatFileSize = (bytes) => {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result.split(",")[1];
      resolve(base64String);
    };
    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };
  });
};

const AssignTaskModal = ({ open, onClose, task, onAssign, createdBy = "" }) => {
  const { user } = useAuth();
  const { setLoading } = useLoader();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;
  const { confirmAction } = useConfirmation();
  const { showAlert } = useAlert();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      department: "",
      assignedTo: "",
      assignedBy: "",
      expectedStart: "",
      expectedCompletion: "",
      status: "103",
      priority: task?.priority || "Medium",
      active: true,
      actionRemark: "",
      document: [],
      meetingReference: "",
    },
    mode: "onBlur",
  });

  const selectedDepartment = watch("department");
  const selectedEmployeeId = watch("assignedTo");
  const expectedStart = watch("expectedStart");

  const [assignedByOptions, setAssignedByOptions] = useState([]);
  const [assignedToOptions, setAssignedToOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [priorityOptions, setPriorityOptions] = useState([]);

  useEffect(() => {
    if (open && task) {
      reset({
        department: "",
        assignedTo: "",
        expectedStart: "",
        expectedCompletion: "",
        priority: task.priority || "Medium",
        active: true,
        actionRemark: "",
        document: [],
        meetingReference: "",
      });
    }
  }, [open, task, reset]);

  const today = new Date().toISOString().split("T")[0];

  const fetchAssignedToDropdown = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(
        `/getEmpDropdown?reportingId=${userId}&ulbId=${ulbId}&deptId=287`,
      );
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: item.EMPLOYEE_NAME,
          value: item.EMPLOYEE_ID,
        }));
        setAssignedToOptions(formatted);
      } else {
        setAssignedToOptions([]);
      }
    } catch (err) {
      setAssignedToOptions([]);
      console.error(err);
      // await showAlert(
      //   err.message || "Failed to fetch Assigned To employee dropdown",
      //   "error"
      // );
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusDropdown = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/getStatusDropdown");
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          ...item,
          label: item.STATUSNAME,
          value: item.STATUSID,
        }));
        setStatusOptions(formatted);
      }
    } catch (err) {
      setStatusOptions([]);
      console.error(err);
      // toast.error(err.message || "Failed to fetch Status dropdown options");
    } finally {
      setLoading(false);
    }
  };

  const submit = async (data) => {
    try {
      const confirmed = await confirmAction(
        "Are you sure you want to assign this task? This action cannot be undone.",
        "Assign Task",
      );
      if (!confirmed) return;

      setLoading(true);
      const document = data.document[0] ?? "";

      const payload = {
        IN_MODE: 1,
        IN_TASKASSIGNMENT_ID: null,
        IN_TASKID: Number(task.id),
        IN_DEPTID: Number(deptId),
        IN_ASSIGNEDBY: Number(userId),
        IN_ASSIGNEDTO: Number(data.assignedTo),
        IN_ASSIGNEDDATE: formatDateToAPI(today),
        IN_STARTDATE: formatDateToAPI(data.expectedStart),
        IN_DUEDATE: formatDateToAPI(data.expectedCompletion),
        IN_STATUSID: Number(data.status),
        IN_PRIORITY: data.priority,
        IN_FINISHEDDATE: null,
        IN_COMPLETEDDATE: null,
        IN_ISACTIVE: data.active ? "Y" : "N",
        IN_ACTIONREMARK: data.actionRemark,
        IN_meetingreference: data.meetingReference,
        IN_USERID: userId,
        IN_FILENAME: document.fileName || null,
        IN_FILEDOC: document.base64 || null,
        IN_FILETYPE: document.fileType || null ,
      };

      const response = await apiClient.post(
        "/AOPT_TASKASSIGNMENT_INSUPD",
        payload,
      );
      if (response.success && response.errorCode === 9999) {
        await showAlert(response.errorMessage, "success");
        reset();
        onClose();
      } else {
        await showAlert(response.errorMessage, "error");
      }
    } catch (error) {
      console.error(error);
      await showAlert(error.message || "Failed to assign task", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAssignedToDropdown();
      fetchStatusDropdown();
    }
  }, [user]);

  if (!open || !task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative"
        style={{ maxWidth: 760 }}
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
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h2>Assign Task</h2>
                  <div className="ms">Step 2 of 2 · Assign to team</div>
                </div>
              </div>
            </div>

            <div className="steps">
              <div className="st done">
                <b>
                  <Check size={14} />
                </b>
                Create task
              </div>
              <div className="sl done"></div>
              <div className="st on">
                <b>2</b>Assign to team
              </div>
            </div>
          </div>

          {/* ────── Body ────── */}
          <div className="mb c3 max-h-[65vh] overflow-y-auto">
            {/* Success banner */}
            <div className="ok full">
              <span className="oi">
                <CheckCircle2 size={16} />
              </span>
              <span>
                Task <b>{task.id}</b> created. Now assign it to a team member.
              </span>
            </div>

            {/* Task summary card */}
            <div className="tsum full">
              <div className="ti2">
                <FileText size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 14.5 }}>{task.title}</b>
                <div className="chips">
                  <span className="chip">
                    <Clock size={12} />{" "}
                    <span>Expected {task.expectedDuration} days</span>
                  </span>
                  <span className="chip">
                    <GitBranch size={12} />{" "}
                    <span>Parent: {task.parent ? "Yes" : "No"}</span>
                  </span>
                </div>
              </div>
              <span className="pill amb">Not assigned</span>
            </div>

            <div className="sec2">ASSIGNMENT DETAILS</div>

            {/* Assign To */}
            <div className={`field ${errors.assignedTo ? "invalid" : ""}`}>
              <label className="lbl">
                Assign To <i>*</i>
              </label>
              <select
                className="input"
                {...register("assignedTo", { required: "Required" })}
              >
                <option value="">Select employee</option>
                {assignedToOptions.map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
              <div className="em">
                <AlertTriangle size={14} /> {errors.assignedTo?.message}
              </div>
            </div>

            {/* Start Date */}
            <div className={`field ${errors.expectedStart ? "invalid" : ""}`}>
              <label className="lbl">
                Task Start Date <i>*</i>
              </label>
              <input
                type="date"
                className="input"
                {...register("expectedStart", { required: "Required" })}
              />
              <div className="em">
                <AlertTriangle size={14} /> {errors.expectedStart?.message}
              </div>
            </div>

            {/* End Date */}
            <div
              className={`field ${errors.expectedCompletion ? "invalid" : ""}`}
            >
              <label className="lbl">
                Task End Date <i>*</i>
              </label>
              <input
                type="date"
                className="input"
                {...register("expectedCompletion", { required: "Required" })}
              />
              <div className="em">
                <AlertTriangle size={14} /> {errors.expectedCompletion?.message}
              </div>
            </div>

            {/* Status */}
            <div className={`field ${errors.status ? "invalid" : ""}`}>
              <label className="lbl">Status</label>
              <select
                className="input"
                {...register("status", { required: "Required" })}
              >
                <option value="">Select status</option>
                {statusOptions.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <div className="em">
                <AlertTriangle size={14} /> {errors.status?.message}
              </div>
            </div>

            {/* Priority */}
            <div className={`field ${errors.priority ? "invalid" : ""}`}>
              <label className="lbl">
                Priority <i>*</i>
              </label>
              <select
                className="input"
                {...register("priority", { required: "Required" })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <div className="em">
                <AlertTriangle size={14} /> {errors.priority?.message}
              </div>
            </div>

            {/* Active */}
            <div className="field">
              <span className="lbl">Active</span>
              <Controller
                name="active"
                control={control}
                render={({ field }) => {
                  const isActive = Boolean(field.value);
                  return (
                    <label className={`switch ${isActive ? "" : "off"}`}>
                      <span className="swt">{isActive ? "Yes" : "No"}</span>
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

            {/* Remark */}
            <div className="field full">
              <label className="lbl">
                Remark <i>*</i>
              </label>
              <input
                type="text"
                placeholder="Enter Remark"
                className="input"
                {...register("actionRemark", { required: "Required" })}
              />
              {errors.actionRemark && (
                <div className="em" style={{ display: "flex" }}>
                  <AlertTriangle size={14} /> {errors.actionRemark.message}
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="field full">
              <label className="lbl">
                Documents
              </label>

              <Controller
                name="document"
                control={control}
                rules={{
                  // validate: (files) =>
                  //   files?.length > 0 || "Please upload at least one document",
                }}
                render={({ field }) => {
                  const files = Array.isArray(field.value) ? field.value : [];
                  return (
                    <div className="space-y-3">
                      <label
                        htmlFor="task-document"
                        style={{ paddingTop: "10px", paddingBottom: "10px" }}
                        className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-blue-50/50 hover:border-blue-400 cursor-pointer transition-all "
                      >
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                          <UploadCloud className="w-6 h-6 text-blue-600" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700">
                          Click to upload documents
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Multiple files allowed · Each file must be smaller
                          than 10 MB
                        </p>
                        <input
                          id="task-document"
                          type="file"
                          multiple
                          className="hidden"
                          onBlur={field.onBlur}
                          onChange={async (e) => {
                            const selectedFiles = Array.from(
                              e.target.files || [],
                            );
                            if (!selectedFiles.length) return;

                            const invalidFiles = selectedFiles.filter(
                              (file) => file.size >= MAX_FILE_SIZE,
                            );
                            if (invalidFiles.length > 0) {
                              toast.error(
                                `These files must be smaller than 10 MB: ${invalidFiles
                                  .map((file) => file.name)
                                  .join(", ")}`,
                              );
                              e.target.value = "";
                              return;
                            }

                            try {
                              const convertedFiles = await Promise.all(
                                selectedFiles.map(async (file) => {
                                  const base64 = await fileToBase64(file);
                                  return {
                                    fileName: file.name,
                                    fileType:
                                      file.type || "application/octet-stream",
                                    fileSize: file.size,
                                    base64,
                                  };
                                }),
                              );
                              const existingFiles = Array.isArray(field.value)
                                ? field.value
                                : [];
                              field.onChange([
                                ...existingFiles,
                                ...convertedFiles,
                              ]);
                            } catch (error) {
                              console.error(error);
                              toast.error("Unable to process selected files");
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {files.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            marginTop: 12,
                          }}
                        >
                          {/* Section Header */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <p
                              style={{
                                margin: 0,
                                fontSize: 12,
                                fontWeight: 700,
                                color: "var(--txt, #0f172a)",
                              }}
                            >
                              SELECTED DOCUMENTS
                            </p>

                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: "var(--mut, #64748b)",
                              }}
                            >
                              {files.length} file(s)
                            </span>
                          </div>

                          {/* Document List */}
                          {files.map((file, index) => (
                            <div
                              key={`${file.fileName}-${index}`}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 12,
                                padding: 12,
                                borderRadius: 10,
                                background: "var(--surf2, #f8fafc)",
                                border: "1px solid var(--line, #e2e8f0)",
                              }}
                            >
                              {/* File Information */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  minWidth: 0,
                                  flex: 1,
                                }}
                              >
                                <div
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 8,
                                    background: "#dbeafe",
                                    color: "#2563eb",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                  }}
                                >
                                  <FileText size={17} />
                                </div>

                                <div style={{ minWidth: 0 }}>
                                  <p
                                    style={{
                                      margin: 0,
                                      fontSize: 13,
                                      fontWeight: 600,
                                      color: "var(--txt, #0f172a)",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                    }}
                                    title={file.fileName}
                                  >
                                    {file.fileName}
                                  </p>

                                  <p
                                    style={{
                                      margin: "3px 0 0",
                                      fontSize: 11,
                                      color: "var(--mut, #64748b)",
                                    }}
                                  >
                                    {file.fileType} · {formatFileSize(file.fileSize)}
                                  </p>
                                </div>
                              </div>

                              {/* Remove Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  field.onChange(files.filter((_, i) => i !== index));
                                }}
                                style={{
                                  width: 32,
                                  height: 32,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  borderRadius: 8,
                                  border: "1px solid var(--line, #e2e8f0)",
                                  background: "#fff",
                                  color: "#e11d48",
                                  cursor: "pointer",
                                  flexShrink: 0,
                                }}
                                title="Remove document"
                                aria-label={`Remove ${file.fileName}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {errors.document && (
                        <div className="em" style={{ display: "flex" }}>
                          <AlertTriangle size={14} /> {errors.document.message}
                        </div>
                      )}
                    </div>
                  );
                }}
              />
            </div>

            {/* Meeting Reference */}
            <div className="field full">
              <label className="lbl">
                Meeting Reference <span className="opt">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Ward review meeting, 10 Nov 2026 — MoM item 4"
                className="input"
                {...register("meetingReference")}
              />
              <div className="hint">
                Meeting or minutes where this assignment was decided
              </div>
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
                Skip for now
              </button>
              <button type="submit" className="btn p" disabled={isSubmitting}>
                <Check size={16} />
                {isSubmitting ? "Assigning…" : "Assign Task"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignTaskModal;
