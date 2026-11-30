import { useState, useEffect, useRef } from "react";
import { Menu, Search, Bell, CheckCheck } from "lucide-react";
import { useAuth } from "../../Context/AuthContext";
import SecondDropdown from "./SecondDropdown"; // Make sure this path is correct

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "Q3 cycle opened",
    body: "Assessments for Q3 are now available.",
    time: "2m ago",
    unread: true,
  },
  {
    id: 2,
    title: "Review requested",
    body: "Ravi requested your review on EMP-047.",
    time: "1h ago",
    unread: true,
  },
  {
    id: 3,
    title: "Report ready",
    body: "Department Comparison · Oct 2026 is ready.",
    time: "Yesterday",
    unread: false,
  },
];

const Header = ({ toggleSidebar, onOpenCommandPalette }) => {
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const userName = user?.username;
  const [corpName, setCorpName] = useState("");
  const [corpEName, setCorpEName] = useState("");
  const [logo, setLogo] = useState(null);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const fetchCorpDetails = async () => {
      if (!ulbId) return;
      try {
        const res = await fetch(`${API_BASE_URL}/textLogo`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ulbId }),
        });
        const data = await res.json();
        if (data.success) {
          setCorpName(data.data.ABC_MUNICIPAL_TEXT);
          setCorpEName(data.data.ABC_MUNICIPAL_ETEXT);
          setLogo(data.data.ULBLOGO);
        }
      } catch (err) {
        console.error("Error fetching corporation details:", err);
      }
    };
    fetchCorpDetails();
  }, [ulbId]);

  useEffect(() => {
    if (!notifOpen) return;
    const onDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [notifOpen]);

  return (
    <header className="top">
      {/* Left: Hamburger */}
      <button
        onClick={toggleSidebar}
        className="ham"
        type="button"
        aria-label="Toggle menu"
      >
        <Menu className="i" />
      </button>

      {/* Center: Organization Info */}
      <div className="org">
        {logo && <img src={logo} alt="Corporation Logo" />}
        <div>
          <b className="devanagari">{corpName || ""}</b>
          <small>{"PERFORMANCE ASSESSMENT SYSTEM"}</small>
        </div>
      </div>

      {/* Search */}
      <label className="srch">
        <Search className="i" />
        <input
          type="search"
          placeholder="Search"
          onClick={onOpenCommandPalette}
          readOnly
        />
        <kbd>Ctrl K</kbd>
      </label>

      {/* Right: Notifications & User */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        {/* Notifications */}
        <div ref={notifRef} style={{ position: "relative" }}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="ib"
            type="button"
            aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
          >
            <Bell className="i" />
            {unreadCount > 0 && <span className="d"></span>}
          </button>

          {notifOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                width: "320px",
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: "14px",
                boxShadow: "0 18px 40px rgba(17,26,58,.12)",
                zIndex: 50,
                overflow: "hidden",
              }}
            >
              <div style={{ height: "3px", background: "var(--grad)" }} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <p style={{ fontSize: "13px", fontWeight: "700" }}>
                  Notifications
                  {unreadCount > 0 && (
                    <span
                      style={{
                        marginLeft: "8px",
                        padding: "2px 6px",
                        background: "var(--priL)",
                        color: "var(--pri)",
                        borderRadius: "6px",
                        fontSize: "10px",
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </p>
                <button
                  onClick={() =>
                    setNotifications((prev) =>
                      prev.map((n) => ({ ...n, unread: false })),
                    )
                  }
                  style={{
                    fontSize: "11px",
                    fontWeight: "600",
                    color: "var(--pri)",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <CheckCheck size={14} /> Mark all read
                </button>
              </div>
              <ul style={{ maxHeight: "300px", overflowY: "auto" }}>
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    style={{
                      padding: "12px 16px",
                      borderBottom: "1px solid #f1f3f9",
                      background: n.unread ? "#f8f9ff" : "#fff",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        alignItems: "flex-start",
                      }}
                    >
                      <span
                        style={{
                          marginTop: "6px",
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          background: n.unread ? "var(--pri)" : "var(--mut2)",
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <p
                          style={{
                            fontSize: "12.5px",
                            fontWeight: "700",
                            color: "var(--txt)",
                          }}
                        >
                          {n.title}
                        </p>
                        <p
                          style={{
                            fontSize: "11.5px",
                            color: "var(--mut)",
                            marginTop: "2px",
                            lineHeight: "1.4",
                          }}
                        >
                          {n.body}
                        </p>
                        <p
                          style={{
                            fontSize: "10px",
                            color: "var(--mut2)",
                            marginTop: "4px",
                          }}
                        >
                          {n.time}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* New User Dropdown */}
        <SecondDropdown userName={userName} />
      </div>
    </header>
  );
};

export default Header;
