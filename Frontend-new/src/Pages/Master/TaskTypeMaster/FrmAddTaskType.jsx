import { useForm, Controller } from "react-hook-form";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  LayoutList,
  Save,
  RotateCcw,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";
import Layout from "../../../Components/Layout";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import { useEffect, useState } from "react";
import { useConfirmation } from "../../../Context/ConfirmationContext";
import SpeechToTextTextarea from "../../../Components/SpeechToTextarea/SpeechToTextarea";

const FrmAddTaskType = () => {
  const navigate = useNavigate();
  const { setLoading } = useLoader();
  const { confirmAction } = useConfirmation();
  const { user } = useAuth();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const location = useLocation();
  const taskType = location.state?.taskType;
  const isEdit = !!taskType;

  const [ulbOptions, setUlbOptions] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      name: taskType?.TASKTYPE_NAME || "",
      active:
        taskType?.TASKTYPE_ISACTIVE === "Y"
          ? true
          : taskType?.TASKTYPE_ISACTIVE === "N"
            ? false
            : true,
      description: taskType?.TASKTYPE_DESC || "",
      ulb: taskType?.ULBID != null ? String(taskType.ULBID) : String(ulbId),
    },
  });

  const onSubmit = async (data) => {
    try {
      const confirmed = await confirmAction(
        "Are you sure you want to create this task type? This action cannot be undone.",
        "Add Task Type",
      );

      if (!confirmed) return;

      setLoading(true);

      const payload = {
        IN_MODE: isEdit ? 2 : 1,
        IN_TASKTYPE_ID: isEdit ? taskType.TASKTYPE_ID : null,
        IN_TASKTYPE_NAME: data.name,
        IN_TASKTYPE_ULBID: Number(data.ulb),
        IN_TASKTYPE_DESC: data.description,
        IN_TASKTYPE_ISACTIVE: data.active ? "Y" : "N",
        IN_USERID: userId,
      };

      const response = await apiClient.post("/AOPT_TASKTYPE_INSUPD", payload);

      if (response.success && response.errorCode === 9999) {
        toast.success(response.errorMessage);
        reset();
        navigate("/master/task-type");
      } else {
        toast.error(response.errorMessage);
      }
    } catch (err) {
      console.error(err);
      isEdit
        ? toast.error(err.message || "Failed to update task type")
        : toast.error(err.message || "Failed to save task type");
    } finally {
      setLoading(false);
    }
  };

  const fetchULBDropdown = async () => {
    try {
      setLoading(true);

      const response = await apiClient.get("/getUlbDropdown");

      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: item.ULB_NAME,
          value: String(item.ULBID),
        }));

        setUlbOptions(formatted);
      } else {
        setUlbOptions([]);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to fetch ULB Dropdown");
      setUlbOptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchULBDropdown();
  }, []);

  useEffect(() => {
    if (taskType && ulbOptions.length > 0) {
      setValue("ulb", String(taskType.ULBID), {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [taskType, ulbOptions, setValue]);

  return (
    <Layout
      title={isEdit ? "Edit Task Type" : "Add Task Type"}
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: isEdit ? "Edit Task Type" : "Add Task Type",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* HERO BANNER */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <LayoutList className="i" />
              </div>
              <div>
                <div className="crumb">
                  <Link to="/dashboard">Home</Link> › Master ›{" "}
                  <Link to="/master/task-type">Task Type Master</Link> ›{" "}
                  {isEdit ? "Edit" : "Add"}
                </div>
                <h1>{isEdit ? "Edit Task Type" : "Add Task Type"}</h1>
                <p>
                  {isEdit
                    ? "Update the task type information"
                    : "Create a new task type for your ULB"}
                </p>
              </div>
            </div>
            <div className="hbtn">
              <Link className="hb t" to="/master/task-type">
                <ArrowLeft className="i" /> Back to Task Type List
              </Link>
            </div>
          </div>
        </section>

        {/* FORM & SIDEBAR GRID */}
        <div
          className="grid r2"
          style={{ gridTemplateColumns: "1fr 320px", gap: "24px" }}
        >
          {/* MAIN FORM CARD */}
          <form className="card" onSubmit={handleSubmit(onSubmit)}>
            <div className="chd bd">
              <div className="cico">
                <LayoutList className="i" />
              </div>
              <div>
                <h3>Task Type Details</h3>
                <div className="s">
                  {isEdit
                    ? "Update the details below"
                    : "Create a new task type"}
                </div>
              </div>
            </div>

            <div
              className="mb"
              style={{ gridTemplateColumns: "1fr 1fr", padding: "24px" }}
            >
              {/* Task Type Name */}
              <div className={`field ${errors.name ? "invalid" : ""}`}>
                <label className="lbl" htmlFor="name">
                  Task Type Name <i>*</i>
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Safety Inspection"
                  className={`input ${errors.name ? "err" : ""}`}
                  autoFocus
                  {...register("name", {
                    required: "Task type name is required",
                    minLength: { value: 2, message: "At least 2 characters" },
                    maxLength: { value: 60, message: "Max 60 characters" },
                  })}
                />
                <div className="em">
                  <AlertTriangle size={14} /> {errors.name?.message}
                </div>
              </div>

              {/* ULB Name */}
              <div className={`field ${errors.ulb ? "invalid" : ""}`}>
                <label className="lbl" htmlFor="ulbName">
                  ULB Name <i>*</i>
                </label>
                <Controller
                  name="ulb"
                  control={control}
                  rules={{ required: "ULB is required" }}
                  render={({ field }) => (
                    <select
                      id="ulbName"
                      className={`input ${errors.ulb ? "err" : ""}`}
                      disabled
                      {...field}
                      value={field.value ?? ""}
                    >
                      <option value="">-- SELECT --</option>
                      {ulbOptions.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  )}
                />
                <div className="em">
                  <AlertTriangle size={14} /> {errors.ulb?.message}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="field">
                <span className="lbl">
                  Status <i>*</i>
                </span>
                <Controller
                  name="active"
                  control={control}
                  render={({ field }) => (
                    <label className={`switch ${field.value ? "" : "off"}`}>
                      <span className="swt">
                        {field.value ? "Active" : "Inactive"}
                      </span>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                      <span className="tg"></span>
                    </label>
                  )}
                />
                <div className="hint">
                  Inactive task types can't be used for new assignments.
                </div>
              </div>

              {/* Description (Spans full width) */}
              <div
                className={`field ${errors.description ? "invalid" : ""}`}
              >
                <SpeechToTextTextarea
                  id="description"
                  label="Description"
                  rows={4}
                  placeholder="What kind of tasks does this type cover?"
                  language="en-IN"
                  error={errors.description?.message}
                  register={register}
                  required="Description is required"
                  minLength={{
                    value: 10,
                    message: "At least 10 characters",
                  }}
                  maxLength={{
                    value: 300,
                    message: "Max 300 characters",
                  }}
                />
              </div>
            </div>

            {/* Form Footer */}
            <div className="formfoot">
              <span className="req">
                <b>*</b> All fields are required
              </span>
              <div className="acts">
                <button
                  type="button"
                  onClick={() => navigate("/master/task-type")}
                  disabled={isSubmitting}
                  className="btn"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => reset()}
                  disabled={!isDirty || isSubmitting}
                  className="btn g"
                >
                  <RotateCcw size={16} /> Reset
                </button>
                <button type="submit" disabled={isSubmitting} className="btn p">
                  <Save size={16} />
                  {isSubmitting
                    ? "Saving…"
                    : isEdit
                      ? "Update Task Type"
                      : "Save Task Type"}
                </button>
              </div>
            </div>
          </form>

          {/* SIDEBAR COLUMN */}
          <div className="col">
            {/* Tips Card */}
            <div className="card tips">
              <h4>
                <Lightbulb size={18} /> Tips
              </h4>
              <ul>
                <li>
                  Use a short, clear name, e.g. <b>Safety Inspection</b> or{" "}
                  <b>Data Migration</b>.
                </li>
                <li>
                  Task types are scoped to a ULB. Pick the ULB that will use it.
                </li>
                <li>
                  Describe the work covered so HODs pick the right type when
                  assigning.
                </li>
              </ul>
            </div>

            {/* Examples Card */}
            <div className="card">
              <div className="chd">
                <h3>Examples</h3>
              </div>
              <div
                className="cb"
                style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
              >
                <span className="pill ind np">Safety Inspection</span>
                <span className="pill grn np">Data Migration</span>
                <span className="pill amb np">Field Survey</span>
                <span className="pill gry np">Report Preparation</span>
                <span className="pill red np">Complaint Resolution</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FrmAddTaskType;
