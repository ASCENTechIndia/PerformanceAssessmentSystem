import { FaLock, FaUser } from "react-icons/fa";
import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import Button from "../../Components/Button";
import Captcha from "../Captcha/Captcha";
import { useAuth } from "../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import apiService from "../../../apiService";
import axios from "axios";
import { setLocale } from "yup";
import { useLoader } from "../../Context/LoaderContext";

const Login = () => {
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [error, setError] = useState(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  // const { setLoading } = useLoader();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [realPassword, setRealPassword] = useState("");
  const [displayPassword, setDisplayPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    in_UserId: "",
    in_password: "",
  });
  const { loginAdmin, login } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "in_password") {
      setRealPassword(value);
      setDisplayPassword(value);
    }
  };

  const handleBlur = () => {
    if (realPassword.length > 0) {
      setDisplayPassword("•".repeat(10));
    }
  };

  const handleFocus = () => {
    setDisplayPassword(realPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (!formData.in_UserId || !formData.in_password) {
      setError("Username and password are required.");
      return;
    }

    if (!isCaptchaValid) {
      setError("Invalid Captcha. Please try again.");
      return;
    }

    try {
      const res = await apiService.post(`login`, formData);
      console.log("Form Data:", formData);
      console.log("API Response:", res);

      // ❌ First check if login failed
      if (
        !res.data ||
        (res.data?.result?.out_ErrorCode !== 0 && !res.data.token)
      ) {
        setError(res.data?.message || "Invalid username or password.");
        setCaptchaKey((prev) => prev + 1); // 🔄 refresh captcha
        setIsCaptchaValid(false);
        return; // stop execution here
      }

      // ✅ Only destructure when login succeeded
      const { token, user, userConfig } = res.data;
      console.log("Login Successful! Proceeding...");

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("userConfig", JSON.stringify(userConfig));
      login(user, token, userConfig);

      if (user.otpValidate === "Y") {
        console.log("OTP Validated. Redirecting to Dashboard...");
        localStorage.setItem("user", JSON.stringify(user));
        window.location.href = "/dashboard";
      } else {
        window.location.href = "/dashboard";
        // navigate();
      }
    } catch (err) {
      console.error("Login API Error:", err);

      // Correctly read backend error message
      const backendMessage = err?.response?.data?.message;
      const fallbackMessage = err?.message?.includes("salt")
        ? "Invalid username or password."
        : backendMessage || err.message || "An error occurred";

      setError(fallbackMessage);
      setCaptchaKey((prev) => prev + 1); // 🔄 refresh captcha
      setIsCaptchaValid(false);
    } finally {
      setLoading(false);
    }
  };

  // const loginUser = async (userid, password) => {
  //   const res = await axios.post(
  //     `${API_BASE_URL}/login`,
  //     {
  //       in_UserId: userid,
  //       in_password: password,
  //     },
  //     {
  //       withCredentials: true,
  //     },
  //   );

  //   if (!res?.data || typeof res.data !== "object") {
  //     throw new Error("Invalid response");
  //   }

  //   if (res.data?.user?.errorCode === 9999) {
  //     return res.data;
  //   }

  //   throw new Error(
  //     res.data?.user?.errorMsg || "Invalid username or password.",
  //   );
  // };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setError(null);

  //   if (!formData.in_UserId || !formData.in_password) {
  //     setError("Username and password are required.");
  //     return;
  //   }

  //   if (!isCaptchaValid) {
  //     setError("Invalid Captcha. Please try again.");
  //     return;
  //   }

  //   try {
  //     const data = await loginUser(formData.in_UserId, formData.in_password);

  //     const { token, user } = data;

  //     localStorage.setItem("token", token);
  //     localStorage.setItem("user", JSON.stringify(user));
  //     loginAdmin(data.user, data.token);

  //     if (user.otpValidate === "Y") {
  //       navigate("/otp-verification", {
  //         state: {
  //           userId: user.userId,
  //           mobile: user.mobileNo,
  //           ulbId: user.out_OrgId,
  //           maskedMobile: user.mobileNo?.replace(
  //             /^(\d{2})\d{6}(\d{2})$/,
  //             "$1******$2",
  //           ),
  //         },
  //       });
  //     } else {
  //       navigate("/dashboard");
  //     }
  //   } catch (err) {
  //     setError(err.message);
  //   }
  // };

  // const handleSilentSubmit = async (userid, password) => {
  //   try {
  //     setLoading(true);
  //     const data = await loginUser(userid, password);
  //     const { token } = data;
  //     const loggedInUser = data.user;

  //     localStorage.setItem("token", token);
  //     localStorage.setItem("user", JSON.stringify(loggedInUser));
  //     loginAdmin(loggedInUser, data.token);

  //     sessionStorage.setItem("performaceAssessSystemSession", "true");
  //     localStorage.setItem("performaceAssessSystemSession", "true");

  //     window.history.replaceState({}, document.title, window.location.pathname);
  //     navigate("/dashboard");
  //   } catch (err) {
  //     setError(err.message || "Silent login failed.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const validateTokenAndLogin = async () => {
  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}/validate-token`,
  //       {},
  //       { withCredentials: true },
  //     );
  //     const outBinds = response.data?.outBinds;
  //     console.log("🔥 validate response", outBinds);

  //     if (outBinds?.out_ErrorCode === 9999) {
  //       console.log("✅ Valid token, logging in silently...");
  //       await handleSilentSubmit(outBinds.out_userid, outBinds.out_encpassword);
  //       return true;
  //     } else {
  //       console.log("❌ Invalid token, redirect needed");
  //       return false;
  //     }
  //   } catch (err) {
  //     console.error("❌ API call failed:", err);
  //     return false;
  //   }
  // };

  // useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   if (token) {
  //     validateTokenAndLogin();
  //   }
  // }, []);

  // useEffect(() => {
  //   const checkSession = async () => {
  //     const ok = await validateTokenAndLogin();
  //     if (!ok) {
  //       window.location.href = "https://nagarkaryavalinewuat.com/";
  //     }
  //   };
  //   checkSession();
  // }, []);

  return (
    <>
      {loading ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(243, 245, 252, 0.8)",
            backdropFilter: "blur(4px)",
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              border: "4px solid var(--priL)",
              borderTopColor: "var(--pri)",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>
            {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
          </style>
        </div>
      ) : (
        <div className="login">
          {/* ================= LEFT: BRANDING ================= */}
          <section className="left">
            {/* Decorative circles */}
            <div
              className="circ"
              style={{ width: 520, height: 520, right: -180, bottom: -200 }}
            />
            <div
              className="circ"
              style={{ width: 340, height: 340, right: -90, bottom: -110 }}
            />

            {/* Org header */}
            <div className="lorg">
              <svg
                viewBox="0 0 24 24"
                style={{ width: 54, height: 54 }}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M12 3 2 8l10 5 10-5z" />
                <path d="m2 13 10 5 10-5" />
              </svg>
              <div>
                <b className="devanagari">
                  अहिल्यानगर महानगरपालिका, अहिल्यानगर
                </b>
                <div>AHILYANAGAR MUNICIPAL CORPORATION</div>
              </div>
            </div>

            {/* Middle content */}
            <div className="lmid">
              <span className="badge">Task Management</span>
              <h1>
                Performance
                <br />
                Assessment System
              </h1>
              <p className="lead">
                Assign, delegate and track work from Management to HODs, Tech
                Leads and every team member in one place.
              </p>

              {/* Feature list (was commented in raw HTML; kept visible here
                  because your current page shows the same 2 features) */}
              <div className="feats">
                <div className="feat">
                  <div className="fi">
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <rect x="9" y="3" width="6" height="5" rx="1.5" />
                      <rect x="3" y="16" width="6" height="5" rx="1.5" />
                      <rect x="15" y="16" width="6" height="5" rx="1.5" />
                      <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
                    </svg>
                  </div>
                  <div>
                    <b>Hierarchical delegation</b>
                    <span>Management → HOD → Tech Lead → Team</span>
                  </div>
                </div>

                <div className="feat">
                  <div className="fi">
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M21 12A9 9 0 1 1 12 3" />
                      <path d="M12 3v9h9a9 9 0 0 0-9-9z" />
                    </svg>
                  </div>
                  <div>
                    <b>Real-time progress</b>
                    <span>Track status, deadlines and rework</span>
                  </div>
                </div>

                <div className="feat">
                  <div className="fi">
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="m12 3 2.8 6 6.2.6-4.7 4.2 1.4 6.2L12 16.8 6.3 20l1.4-6.2L3 9.6 9.2 9z" />
                    </svg>
                  </div>
                  <div>
                    <b>Performance insights</b>
                    <span>Fair, data-driven assessments</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ opacity: 0.65, fontSize: 12 }}>
              ● © 2026 · PAS v1.0.0
            </div>
          </section>

          {/* ================= RIGHT: LOGIN FORM ================= */}
          <section className="right">
            <div className="box">
              {/* Small logo (SVG in raw HTML was an <img>; kept inline SVG
                  so no extra image asset is required) */}
              <svg
                className="logo"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--pri)"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M12 14 4 6" />
                <path d="M4.34 16a8 8 0 1 1 15.32 0" />
                <circle cx="12" cy="14" r="1" />
              </svg>

              <h2>Welcome back</h2>
              <div className="sub2">
                Sign in to{" "}
                <b style={{ color: "var(--pri)" }}>
                  Performance Assessment System
                </b>
              </div>

              <form onSubmit={handleSubmit} autoComplete="off" noValidate>
                {/* Username */}
                <div className="field">
                  <label className="lbl" htmlFor="in_UserId">
                    User Name <i>*</i>
                  </label>
                  <div className="iwrap">
                    <span className="ico">
                      <FaUser size={14} />
                    </span>
                    <input
                      type="text"
                      id="in_UserId"
                      name="in_UserId"
                      placeholder="Enter user name"
                      autoComplete="username"
                      className="input"
                      value={formData.in_UserId}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="field">
                  <label
                    className="lbl"
                    htmlFor="in_password"
                    style={{ display: "flex" }}
                  >
                    Password
                    <a
                      href="#"
                      style={{ marginLeft: "auto", color: "var(--pri)" }}
                      onClick={(e) => e.preventDefault()}
                    >
                      Forgot password?
                    </a>
                  </label>
                  <div className="iwrap">
                    <span className="ico">
                      <FaLock size={14} />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="in_password"
                      name="in_password"
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="input"
                      required
                      value={displayPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      onFocus={handleFocus}
                      style={{ paddingRight: "40px" }}
                    />
                    <button
                      type="button"
                      className="eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Captcha */}
                <div className="field">
                  <Captcha
                    key={captchaKey}
                    onValidate={(isValid) => setIsCaptchaValid(isValid)}
                  />
                </div>

                {/* Error message */}
                {error && (
                  <div
                    style={{
                      background: "var(--badL)",
                      border: "1px solid var(--bad)",
                      color: "var(--bad)",
                      padding: "12px 14px",
                      borderRadius: "12px",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      marginBottom: 18,
                    }}
                  >
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      style={{
                        flexShrink: 0,
                        marginTop: 2,
                        width: 16,
                        height: 16,
                      }}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {/* Remember me */}
                <label className="rem">
                  <input type="checkbox" />
                  Remember my login on this device
                </label>

                {/* Submit */}
                <Button
                  type="submit"
                  className="btn p"
                  style={{
                    width: "100%",
                    height: 48,
                    fontSize: 14,
                    borderRadius: 13,
                  }}
                >
                  Sign In
                </Button>
              </form>

              <div className="secure">
                <svg
                  style={{
                    width: 12,
                    height: 12,
                    display: "inline",
                    marginRight: 4,
                    verticalAlign: "-1px",
                  }}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Secured by PAS Authentication
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
};

export default Login;
