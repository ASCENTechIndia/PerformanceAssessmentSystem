import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { X, CheckCircle2, AlertTriangle } from "lucide-react";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
import { useAlert } from "../../../Context/AlertContext";

const DEFAULTS = {
  IN_TASKSTATUS_CODE: "",
  IN_TASKSTATUS_NAME: "",
  IN_TASKSTATUS_BGCOLOR: "#E0F2FE",
  IN_TASKSTATUS_FORECOLOR: "#0369A1",
  IN_DISPLAYORDER: 1,
  IN_FINALSTATUS: false,
  IN_ISACTIVE: true,
};

const StatusConfigFormModal = ({ open, editing, onClose, onSaved }) => {
  const { user } = useAuth();
  const userId = user?.userId || "SYSTEM";
  const { showAlert } = useAlert();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: DEFAULTS });

  const bg = watch("IN_TASKSTATUS_BGCOLOR");
  const fg = watch("IN_TASKSTATUS_FORECOLOR");
  const previewName = watch("IN_TASKSTATUS_NAME");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      // fill the form for editing
      reset({
        IN_TASKSTATUS_CODE: editing.STATUSCODE || "",
        IN_TASKSTATUS_NAME: editing.STATUSNAME || "",
        IN_TASKSTATUS_BGCOLOR: editing.BGCOLOR || "",
        IN_TASKSTATUS_FORECOLOR: editing.FORECOLOR || "",
        IN_DISPLAYORDER: Number(editing.DISPLAYORDER),
        IN_FINALSTATUS: Number(editing.FINALSTATUS) === 1 ? true : false,
        IN_ISACTIVE: Number(editing.ISACTIVE),
      });
    } else {
      reset(DEFAULTS);
    }
  }, [open, editing, reset]);

  const onSubmit = async (data) => {
    const isEdit = !!editing;

    const payload = {
      IN_MODE: isEdit ? "2" : "1",
      IN_TASKSTATUS_ID: isEdit ? Number(editing.STATUSID) : null,
      IN_TASKSTATUS_CODE: data.IN_TASKSTATUS_CODE.trim(),
      IN_TASKSTATUS_NAME: data.IN_TASKSTATUS_NAME.trim(),
      IN_TASKSTATUS_BGCOLOR: data.IN_TASKSTATUS_BGCOLOR || null,
      IN_TASKSTATUS_FORECOLOR: data.IN_TASKSTATUS_FORECOLOR || null,
      IN_DISPLAYORDER: Number(data.IN_DISPLAYORDER),
      IN_FINALSTATUS: data.IN_FINALSTATUS ? 1 : 0,
      IN_ISACTIVE: data.IN_ISACTIVE ? 1 : 0,
      IN_USERID: userId,
    };

    try {
      const res = await apiClient.post("/AOPT_TASKSTATUS_INSUPD", payload);
      const code = Number(res?.errorCode);
      const ok = res?.success === true && code === 9999;

      if (ok) {
        await showAlert(
          res?.errorMessage || (isEdit ? "Status updated" : "Status created"),
          "success"
        );
        onSaved?.();
      } else {
        await showAlert.error(res?.errorMessage || res?.message || "Operation failed");
      }
    } catch (err) {
      await showAlert(
        err?.response?.data?.message || err?.message || "Request failed",
        "error"
      );
    }
  };

  if (!open) return null;

  return (
    <div className="ov show">
      <div className="modal" style={{ maxWidth: "650px" }}>
        {/* Header */}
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
                <h2>{editing ? "Edit Status Config" : "Add Status Config"}</h2>
                <div className="ms">
                  {editing
                    ? "Update the details for this status."
                    : "Fill in the details to create a new status."}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mb"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* Live Preview */}
          <div className="note" style={{ justifyContent: "space-between" }}>
            <span className="lbl" style={{ marginBottom: 0 }}>
              Live preview
            </span>
            <span
              className="pill np"
              style={{
                backgroundColor: bg || "#e2e8f0",
                color: fg || "#334155",
                fontSize: "13px",
                padding: "6px 14px",
              }}
            >
              {previewName || "Status Name"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            {/* Status Code */}
            <div
              className={`field ${errors.IN_TASKSTATUS_CODE ? "invalid" : ""}`}
            >
              <label className="lbl">
                Status Code <i>*</i>
              </label>
              <input
                type="text"
                placeholder="e.g. P, IP, C"
                className={`input ${errors.IN_TASKSTATUS_CODE ? "err" : ""}`}
                {...register("IN_TASKSTATUS_CODE", {
                  required: "Status code is required",
                  maxLength: { value: 50, message: "Max 50 characters" },
                  pattern: {
                    value: /^[A-Za-z0-9_\-]+$/,
                    message: "Only letters, digits, _ and -",
                  },
                })}
              />
              <div className="em">
                <AlertTriangle size={14} /> {errors.IN_TASKSTATUS_CODE?.message}
              </div>
            </div>

            {/* Status Name */}
            <div
              className={`field ${errors.IN_TASKSTATUS_NAME ? "invalid" : ""}`}
            >
              <label className="lbl">
                Status Name <i>*</i>
              </label>
              <input
                type="text"
                placeholder="e.g. Pending"
                className={`input ${errors.IN_TASKSTATUS_NAME ? "err" : ""}`}
                {...register("IN_TASKSTATUS_NAME", {
                  required: "Status name is required",
                  minLength: { value: 2, message: "Min 2 characters" },
                  maxLength: { value: 200, message: "Max 200 characters" },
                })}
              />
              <div className="em">
                <AlertTriangle size={14} /> {errors.IN_TASKSTATUS_NAME?.message}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            {/* Background Color */}
            <div className="field">
              <label className="lbl">Background Color</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="color"
                  {...register("IN_TASKSTATUS_BGCOLOR")}
                  style={{
                    width: "42px",
                    height: "42px",
                    padding: "2px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    border: "1px solid var(--line)",
                  }}
                />
                <input
                  type="text"
                  {...register("IN_TASKSTATUS_BGCOLOR")}
                  placeholder="#E0F2FE"
                  className="input"
                  style={{ flex: 1, fontFamily: "monospace" }}
                />
              </div>
            </div>

            {/* Foreground Color */}
            <div className="field">
              <label className="lbl">Foreground Color</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="color"
                  {...register("IN_TASKSTATUS_FORECOLOR")}
                  style={{
                    width: "42px",
                    height: "42px",
                    padding: "2px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    border: "1px solid var(--line)",
                  }}
                />
                <input
                  type="text"
                  {...register("IN_TASKSTATUS_FORECOLOR")}
                  placeholder="#0369A1"
                  className="input"
                  style={{ flex: 1, fontFamily: "monospace" }}
                />
              </div>
            </div>
          </div>

          {/* Display Order */}
          <div className={`field ${errors.IN_DISPLAYORDER ? "invalid" : ""}`}>
            <label className="lbl">
              Display Order <i>*</i>
            </label>
            <input
              type="number"
              min={0}
              className={`input ${errors.IN_DISPLAYORDER ? "err" : ""}`}
              {...register("IN_DISPLAYORDER", {
                required: "Display order is required",
                valueAsNumber: true,
                min: { value: 0, message: "Must be 0 or more" },
                validate: (v) =>
                  Number.isInteger(Number(v)) || "Must be an integer",
              })}
            />
            <div className="em">
              <AlertTriangle size={14} /> {errors.IN_DISPLAYORDER?.message}
            </div>
          </div>

          {/* Toggles */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            {/* Active Status */}
            <div className="field">
              <label className="lbl">Active Status</label>
              <Controller
                name="IN_ISACTIVE"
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
            </div>

            {/* Final Status */}
            <div className="field">
              <label className="lbl">Final Status</label>
              <Controller
                name="IN_FINALSTATUS"
                control={control}
                render={({ field }) => (
                  <label className={`switch ${field.value ? "" : "off"}`}>
                    <span className="swt">{field.value ? "Yes" : "No"}</span>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    <span className="tg"></span>
                  </label>
                )}
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="mf">
          <div className="acts">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="btn p"
            >
              {isSubmitting
                ? "Saving..."
                : editing
                  ? "Update Status"
                  : "Create Status"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusConfigFormModal;
