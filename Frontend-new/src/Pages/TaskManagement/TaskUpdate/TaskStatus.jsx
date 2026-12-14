import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  ClipboardList,
  Upload,
  X,
  FileText,
  Check,
  Zap,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import Layout from "../../../Components/Layout";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import apiClient from "../../../../apiClient";
import { useConfirmation } from "../../../Context/ConfirmationContext";
import SpeechToTextTextarea from "../../../Components/SpeechToTextarea/SpeechToTextarea";

const TaskStatus = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userId = user?.userId;
  const { setLoading } = useLoader();
  const { confirmAction } = useConfirmation();

  const task = location.state?.task;

  // console.log(task);

  // States
  const [statusOptions, setStatusOptions] = useState([]);
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);

  // Form Hook
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      status: "",
      remarks: "",
    },
    mode: "onBlur",
  });

  // Fetch Status Dropdown
  const fetchStatusDropdown = async () => {
    try {
      const response = await apiClient.get("/getStatusDropdown");
      if (response.success && Array.isArray(response.data)) {
        const formatted = response.data.map((item) => ({
          label: item.STATUSNAME,
          value: String(item.STATUSID),
        }));
        setStatusOptions(formatted);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to fetch Status dropdown options");
    }
  };

  useEffect(() => {
    fetchStatusDropdown();
  }, []);

  // Set default status when options load and task has a status
  useEffect(() => {
    if (statusOptions.length && task?.STATUSNAME) {
      const matchedOption = statusOptions.find(
        (opt) => opt.label.toLowerCase() === task.STATUSNAME.toLowerCase(),
      );
      if (matchedOption) {
        setValue("status", matchedOption.value, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    }
  }, [statusOptions, task, setValue]);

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
    e.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Convert uploaded file to Base64
  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result.split(",")[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Submit Handler
  const onSubmit = async (data) => {
    try {
      const confirmed = await confirmAction(
        "Are you sure you want to update the task status?",
        "Task Progress",
      );
      if (!confirmed) return;

      setLoading(true);

      const file = files[0];
      let fileBase64 = "";
      let fileName = "";
      let fileType = "";

      if (file) {
        fileBase64 = await convertFileToBase64(file);
        fileName = file.name;
        fileType = `.${file.name.split(".").pop().toLowerCase()}`;
      }

      const payload = {
        IN_TASKASSIGNID: Number(task?.taskAssignId),
        IN_STATUSID: Number(data.status),
        IN_ACTIONBY: Number(userId),
        IN_userid: String(userId),
        IN_COMMENT: data.remarks,
        IN_FILENAME: fileName,
        IN_FILEDOC: fileBase64,
        IN_FILETYPE: fileType,
      };

      const response = await apiClient.post("/AOPT_TASK_PROGRESS_upd", payload);

      if (
        response.success &&
        (response.errorCode === 9999 || response.errorCode === 0)
      ) {
        toast.success(response.errorMessage || "Task updated successfully");
        reset();
        setFiles([]);
        navigate("/task-management/tasks");
      } else {
        toast.error(response.errorMessage || "Failed to update task");
      }
    } catch (error) {
      console.error("Task Progress Error:", error);
      toast.error(error.message || "Failed to submit task progress");
    } finally {
      setLoading(false);
    }
  };

  // Fallback UI if page is refreshed (state is lost)
  if (!task) {
    return (
      <Layout title="Task Progress">
        <div
          className="card"
          style={{ textAlign: "center", maxWidth: 480, margin: "40px auto" }}
        >
          <div className="cb" style={{ padding: 24 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#eef2ff",
                color: "#4f46e5",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <ClipboardList size={22} />
            </div>
            <p style={{ fontSize: 14, color: "var(--txt)", marginBottom: 16 }}>
              Task information not found. Please go back and select a task
              again.
            </p>
            <button
              onClick={() => navigate(-1)}
              className="btn p"
              type="button"
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="Task Progress"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Task Progress",
      }}
    >
      {/* ─────────── HERO BANNER ─────────── */}
      <section className="hero">
        <div className="hrow">
          <div className="ttl">
            <div className="hic">
              <ClipboardList className="i" size={22} />
            </div>
            <div>
              <div className="crumb">
                <a href="/dashboard">Home</a> › Task Progress ›{" "}
                {task?.id || task?.TASK_ID || "—"}
              </div>
              <h1>Task Progress</h1>
              <p>Update the status of your task and submit your work</p>
            </div>
          </div>
          <div className="hbtn">
            <button className="hb t" type="button" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} />
              Go Back
            </button>
          </div>
        </div>

        {/* Task ID + Title stat cards */}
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
              <div className="l">Task ID</div>
              <div className="v" style={{ fontSize: 26 }}>
                {task?.id || task?.TASK_ID || "—"}
              </div>
            </div>
          </div>

          <div className="k" style={{ flex: 1, minWidth: 240 }}>
            <div className="ki k-vio">
              <FileText className="i" size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="l">Task Title</div>
              <div
                className="v"
                style={{
                  fontSize: 22,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={task?.title || task?.TASK_TITLE}
              >
                {task?.title || task?.TASK_TITLE || "—"}
              </div>
            </div>
            <span
              style={{
                marginLeft: "auto",
                background: "#fff",
                color: "#4f46e5",
                fontWeight: 800,
                borderRadius: 20,
                padding: "7px 14px",
                fontSize: 12.5,
                flexShrink: 0,
              }}
            >
              ● {task?.statusName || task?.STATUSNAME || "Assigned"}
            </span>
          </div>
        </div>
      </section>

      {/* ─────────── MAIN GRID ─────────── */}
      <div
        className="grid r2"
        style={{ gridTemplateColumns: "1fr 330px", marginTop: 20 }}
      >
        {/* ===== LEFT: Take Action form ===== */}
        <form className="card" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="chd bd">
            <div className="cico">
              <Zap className="i" size={18} />
            </div>
            <div>
              <h3>Take Action</h3>
              <div className="s">
                Task Submission · update status, add remarks and attach proof of
                work
              </div>
            </div>
          </div>

          <div
            style={{
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {/* Current Status */}
            <div className="field" style={{ maxWidth: 420 }}>
              <label className="lbl" htmlFor="status">
                Current Status <i>*</i>
              </label>
              <select
                id="status"
                className="input"
                aria-invalid={!!errors.status}
                {...register("status", { required: "Status is required" })}
              >
                <option value="">Select Status</option>
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.status && (
                <div className="em" style={{ display: "flex" }}>
                  <Info size={14} />
                  {errors.status.message}
                </div>
              )}
            </div>

            {/* Remarks */}
            <div className="field">
              <SpeechToTextTextarea
                id="remarks"
                label="Remarks"
                rows={4}
                placeholder="Enter your remarks here…"
                language="en-IN"
                error={errors.remarks?.message}
                register={register}
                required="Remarks are required"
                minLength={{
                  value: 10,
                  message: "At least 10 characters",
                }}
              />
              <div className="hint">
                Mention what was done, any blockers and next steps
              </div>
            </div>

            {/* Attachments */}
            <div className="field">
              <span className="lbl">Attachments</span>

              <label
                className="drop"
                onClick={(e) => {
                  // let the hidden input handle it; fallback click for safety
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <div
                  className="di"
                  onClick={(e) => {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <Upload className="i" size={18} />
                </div>
                <div style={{ fontSize: 14 }}>
                  <b>Drag files here</b> or{" "}
                  <b
                    style={{ color: "var(--pri, #2563eb)", cursor: "pointer" }}
                    onClick={(e) => {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }}
                  >
                    browse
                  </b>
                </div>
                <div
                  style={{
                    color: "var(--mut)",
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  PDF, JPG, PNG, XLSX up to 5 MB each
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    justifyContent: "center",
                    marginTop: 12,
                  }}
                >
                  <span className="pill red">PDF</span>
                  <span className="pill amb">JPG</span>
                  <span className="pill ind">PNG</span>
                  <span className="pill grn">XLSX</span>
                </div>
              </label>

              {/* Selected files */}
              <div className="files">
                {files.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 8,
                      marginTop: 12,
                    }}
                  >
                    {files.map((file, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "6px 10px",
                          borderRadius: 8,
                          background: "var(--surf2, #f8fafc)",
                          border: "1px solid var(--line, #e2e8f0)",
                          fontSize: 11.5,
                        }}
                      >
                        <FileText
                          size={14}
                          style={{ color: "#2563eb", flexShrink: 0 }}
                        />
                        <span
                          style={{
                            fontWeight: 600,
                            color: "var(--txt)",
                            maxWidth: 160,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        <span style={{ color: "var(--mut)" }}>
                          {(file.size / 1024).toFixed(0)} KB
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          style={{
                            marginLeft: 4,
                            padding: 2,
                            borderRadius: 4,
                            color: "var(--mut)",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                          }}
                          title="Remove file"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form footer */}
          <div className="formfoot">
            <span className="req">
              <b>*</b> Required fields
            </span>
            <div className="acts">
              <button
                type="button"
                className="btn"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn p">
                <Check size={16} />
                {isSubmitting ? "Submitting…" : "Submit"}
              </button>
            </div>
          </div>
        </form>

        {/* ===== RIGHT: Task details + Status flow ===== */}
        <div className="col">
          {/* Task Details card */}
          <div className="card">
            <div className="chd">
              <h3>Task Details</h3>
            </div>
            <div className="cb">
              <div className="kv">
                <span>Task ID</span>
                <b>{task?.id || task?.TASK_ID || "—"}</b>
              </div>
              <div className="kv">
                <span>Task Title</span>
                <b style={{ textAlign: "right" }}>
                  {task?.title || task?.TASK_TITLE || "—"}
                </b>
              </div>
              <div className="kv">
                <span>Current Status</span>
                <span
                  className="pill ind"
                  style={{ width: "auto", color: "var(--pri)" }}
                >
                  {task?.statusName || task?.STATUSNAME || "Assigned"}
                </span>
              </div>
            </div>
          </div>

          {/* Status flow timeline */}
          <div className="card tips" style={{ marginTop: 16 }}>
            <h4>
              <Info className="i" size={16} />
              Status flow
            </h4>
            <div className="tl">
              <div className={`ti ${task.statusName === "Assigned" ? "on" : ""}`}>
                <b>Assigned</b>
                <small>Task received and waiting to start</small>
              </div>
              <div className={`ti ${task.statusName === "In Progress" ? "on" : ""}`}>
                <b>In Progress</b>
                <small>You have started working on the task</small>
              </div>
              <div className="ti">
                <b>Submitted for review</b>
                <small>Work sent to your reporting officer</small>
              </div>
              <div className={`ti ${task.statusName === "Completed" ? "on" : ""}`}>
                <b>Completed / Rework</b>
                <small>Approved, or sent back with comments</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TaskStatus;
