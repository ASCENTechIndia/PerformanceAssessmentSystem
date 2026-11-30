import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import {
  ArrowLeft,
  Network,
  Save,
  RotateCcw,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";
import Layout from "../../../Components/Layout";
import apiClient from "../../../../apiClient";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import { toast } from "sonner";

const HierarchyMapping = () => {
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const userId = user?.userId;
  const navigate = useNavigate();

  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [officerOptions, setOfficerOptions] = useState([]);

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      department: "",
      employee: "",
      reportingOfficer: "",
      active: true,
    },
  });

  const watchDepartment = watch("department");
  const watchEmployee = watch("employee");

  const fetchDepartmentDropdown = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/getDepartmentDropdown");
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: item.DEPT_NAME,
          value: item.DEPT_ID,
        }));
        setDepartmentOptions(formatted);
      } else {
        setDepartmentOptions([]);
      }
    } catch (err) {
      setDepartmentOptions([]);
      console.error(err);
      toast.error(err.message || "Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeDropdown = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(
        `/getEmployeeDropdown?deptId=${encodeURIComponent(watchDepartment)}&ulbId=${ulbId}`,
      );
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        const formatted = response.data.map((item) => ({
          label: `${item.EMPLOYEE_NAME} - ${item.DESI_NAME}`,
          value: item.EMPID,
        }));
        setEmployeeOptions(formatted);
      } else {
        setEmployeeOptions([]);
      }
    } catch (err) {
      setEmployeeOptions([]);
      console.error(err);
      toast.error(err.message || "Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const onHierarchyMapSubmit = async (data) => {
    try {
      setLoading(true);
      const mappingPayload = {
        IN_MODE: 1,
        IN_ULBID: Number(ulbId),
        IN_EMPLOYEE_ID: Number(data.employee),
        IN_REPORTINGTO: Number(data.reportingOfficer),
        IN_ISACTIVE: data.active ? "Y" : "N",
        IN_USERID: userId,
      };

      const response = await apiClient.post(
        "/aopt_employee_mapping_insupd",
        mappingPayload,
      );

      if (response.success && response.errorCode === 9999) {
        toast.success(response.errorMessage);
        reset();
        navigate("/master/HierarchyMapping", {
          replace: true,
        });
      } else {
        toast.error(response.errorMessage);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to submit mapping data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentDropdown();
  }, []);

  useEffect(() => {
    if (ulbId && watchDepartment) {
      fetchEmployeeDropdown();
    }
  }, [ulbId, watchDepartment]);

  useEffect(() => {
    if (watchEmployee && employeeOptions.length) {
      const officers = employeeOptions.filter(
        (item) =>
          String(item.value) !== String(encodeURIComponent(watchEmployee)),
      );
      setOfficerOptions(officers);
    }
  }, [watchEmployee, employeeOptions]);

  return (
    <Layout
      title="Add Employee Mapping"
      breadcrumb={{
        homeLink: "/dashboard",
        homeText: "Home",
        current: "Hierarchy Mapping",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* HERO BANNER */}
        <section className="hero">
          <div className="hrow">
            <div className="ttl">
              <div className="hic">
                <Network className="i" />
              </div>
              <div>
                <div className="crumb">
                  <Link to="/dashboard">Home</Link> › Master ›{" "}
                  <Link to="/master/HierarchyMapping">Hierarchy Mapping</Link> ›
                  Add
                </div>
                <h1>Map Employee Hierarchy</h1>
                <p>
                  Assign a reporting officer to define the organizational
                  structure.
                </p>
              </div>
            </div>
            <div className="hbtn">
              <Link className="hb t" to="/master/HierarchyMapping">
                <ArrowLeft className="i" /> Back to List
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
          <form className="card" onSubmit={handleSubmit(onHierarchyMapSubmit)}>
            <div className="chd bd">
              <div className="cico">
                <Network className="i" />
              </div>
              <div>
                <h3>Reporting Structure</h3>
                <div className="s">
                  Select the employee and their reporting officer
                </div>
              </div>
            </div>

            <div
              className="mb"
              style={{ gridTemplateColumns: "1fr 1fr", padding: "24px" }}
            >
              {/* Department */}
              <div className={`field ${errors.department ? "invalid" : ""}`}>
                <label className="lbl" htmlFor="department">
                  Department <i>*</i>
                </label>
                <select
                  id="department"
                  className={`input ${errors.department ? "err" : ""}`}
                  {...register("department", {
                    required: "Department is required",
                  })}
                >
                  <option value="">Select Department…</option>
                  {departmentOptions.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <div className="em">
                  <AlertTriangle size={14} /> {errors.department?.message}
                </div>
              </div>

              {/* Employee */}
              <div className={`field ${errors.employee ? "invalid" : ""}`}>
                <label className="lbl" htmlFor="employee">
                  Employee <i>*</i>
                </label>
                <select
                  id="employee"
                  className={`input ${errors.employee ? "err" : ""} ${!watchDepartment ? "cursor-not-allowed" : ""}`}
                  disabled={!watchDepartment}
                  {...register("employee", {
                    required: "Employee is required",
                  })}
                >
                  <option value="">Select Employee…</option>
                  {employeeOptions.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <div className="em">
                  <AlertTriangle size={14} /> {errors.employee?.message}
                </div>
              </div>

              {/* Reporting Officer */}
              <div
                className={`field ${errors.reportingOfficer ? "invalid" : ""}`}
                style={{ gridColumn: "1 / -1" }}
              >
                <label className="lbl" htmlFor="reportingOfficer">
                  Reporting Officer <i>*</i>
                </label>
                <select
                  id="reportingOfficer"
                  className={`input ${errors.reportingOfficer ? "err" : ""} ${!watchEmployee ? "cursor-not-allowed" : ""}`}
                  disabled={!watchEmployee}
                  {...register("reportingOfficer", {
                    required: "Reporting Officer is required",
                  })}
                >
                  <option value="">Select Officer…</option>
                  {officerOptions.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <div className="em">
                  <AlertTriangle size={14} /> {errors.reportingOfficer?.message}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label className="lbl">
                  Status <i>*</i>
                </label>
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
                  Inactive mappings will not be used for task assignments.
                </div>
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
                  onClick={() => navigate("/master/HierarchyMapping")}
                  className="btn"
                >
                  Cancel
                </button>
                <button type="button" onClick={() => reset()} className="btn g">
                  <RotateCcw size={16} /> Reset
                </button>
                <button type="submit" className="btn p">
                  <Save size={16} /> Save Mapping
                </button>
              </div>
            </div>
          </form>

          {/* SIDEBAR COLUMN */}
          <div className="col">
            {/* Tips Card */}
            <div className="card tips">
              <h4>
                <Lightbulb size={18} /> Hierarchy Tips
              </h4>
              <ul>
                <li>
                  Select the employee first, then choose who they report to.
                </li>
                <li>An employee cannot report to themselves.</li>
                <li>
                  Top-level officers (like HODs) should report to the CEO or
                  remain unassigned if they are the head.
                </li>
              </ul>
            </div>

            {/* Info Card */}
            <div className="card">
              <div className="chd">
                <h3>Note</h3>
              </div>
              <div className="cb">
                <p
                  style={{
                    fontSize: "12.5px",
                    color: "var(--mut)",
                    lineHeight: "1.5",
                  }}
                >
                  The reporting officer you select will be the one who reviews
                  tasks and approves extensions for this employee.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HierarchyMapping;
