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
          {/* LEFT SIDE - BRANDING */}
          <div className="left">
            {/* Decorative Circles */}
            <div
              className="circ"
              style={{
                width: "300px",
                height: "300px",
                top: "-100px",
                right: "-100px",
              }}
            />
            <div
              className="circ"
              style={{
                width: "500px",
                height: "500px",
                bottom: "-200px",
                left: "-200px",
              }}
            />

            <div className="lorg">
              <svg
                style={{ width: "58px", height: "58px" }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
              >
                <path d="M12 3 2 8l10 5 10-5z" />
                <path d="m2 13 10 5 10-5" />
              </svg>
              <div>
                <b>Ahilyanagar Municipal Corporation</b>
                <div>PERFORMANCE ASSESSMENT SYSTEM</div>
              </div>
            </div>

            <div className="lmid">
              <span className="badge">SECURE PORTAL</span>
              <h1>
                Measure.
                <br />
                Evaluate.
                <br />
                Excel.
              </h1>
              <p className="lead">
                Track employee performance, assign tasks, and achieve
                organizational goals through data-driven assessments.
              </p>

              <div className="feats">
                <div className="feat">
                  <div className="fi">
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div>
                    <b>Role-Based Access</b>
                    <span>
                      Secure authentication for HODs, Seniors, and Juniors.
                    </span>
                  </div>
                </div>
                <div className="feat">
                  <div className="fi">
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                    >
                      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                      <path d="M22 12A10 10 0 0 0 12 2v10z" />
                    </svg>
                  </div>
                  <div>
                    <b>Real-Time Analytics</b>
                    <span>
                      Instant insights into departmental performance metrics.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE - LOGIN FORM */}
          <div className="right">
            <div className="box">
              <svg
                className="logo"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--pri)"
                strokeWidth="2"
              >
                <path d="M12 14 4 6" />
                <path d="M4.34 16a8 8 0 1 1 15.32 0" />
                <circle cx="12" cy="14" r="1" />
              </svg>

              <h2>Welcome Back</h2>
              <p className="sub2">Sign in to your account to continue</p>

              <form onSubmit={handleSubmit}>
                {/* Username Field */}
                <div className="field">
                  <label className="lbl" htmlFor="in_UserId">
                    User ID <i>*</i>
                  </label>
                  <div className="iwrap">
                    <div className="ico">
                      <FaUser size={14} />
                    </div>
                    <input
                      type="text"
                      id="in_UserId"
                      name="in_UserId"
                      placeholder="Enter your User ID"
                      autoComplete="username"
                      className="input"
                      value={formData.in_UserId}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="field">
                  <label className="lbl" htmlFor="in_password">
                    Password <i>*</i>
                  </label>
                  <div className="iwrap">
                    <div className="ico">
                      <FaLock size={14} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="in_password"
                      name="in_password"
                      placeholder="Enter your password"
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
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Captcha Component */}
                <div className="field">
                  <Captcha
                    key={captchaKey}
                    onValidate={(isValid) => setIsCaptchaValid(isValid)}
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div
                    style={{
                      background: "var(--badL)",
                      border: "1px solid var(--bad)",
                      color: "var(--bad)",
                      padding: "12px 14px",
                      borderRadius: "12px",
                      fontSize: "12.5px",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      marginBottom: "18px",
                    }}
                  >
                    <svg
                      className="i"
                      viewBox="0 0 24 24"
                      style={{
                        flexShrink: 0,
                        marginTop: "2px",
                        width: "16px",
                        height: "16px",
                      }}
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {/* Remember Me */}
                <label className="rem">
                  <input type="checkbox" />
                  Remember my login on this device
                </label>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="btn p"
                  style={{
                    width: "100%",
                    height: "48px",
                    fontSize: "14px",
                    borderRadius: "13px",
                  }}
                >
                  Sign In
                </Button>
              </form>

              <div className="secure">
                <svg
                  style={{
                    width: "12px",
                    height: "12px",
                    display: "inline",
                    marginRight: "4px",
                    verticalAlign: "-1px",
                  }}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Secured by PAS Authentication
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
