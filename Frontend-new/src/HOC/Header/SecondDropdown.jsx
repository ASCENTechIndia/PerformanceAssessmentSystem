import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDown, LogOut, User, Lock } from "lucide-react"; // Using Lucide to match the new theme
import { useAuth } from "../../Context/AuthContext"; // Import your auth context
import { useNavigate } from "react-router-dom";

const SecondDropdown = ({ userName = "Admin" }) => {
  const { logout } = useAuth(); // Assuming you have a logout function in your context
  const navigate = useNavigate();

  // Generate initials for the avatar
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
  };

  const handleLogout = () => {
    localStorage.clear();
    logout();
    navigate("/login");
  };

  return (
    <Menu as="div" style={{ position: "relative" }}>
      {/* Trigger Button */}
      <MenuButton className="me">
        <div className="av g1">{getInitials(userName)}</div>
        <ChevronDown className="i" />
      </MenuButton>

      {/* Dropdown Menu */}
      <MenuItems
        transition
        style={{
          position: "absolute",
          right: 0,
          top: "calc(100% + 8px)",
          width: "210px",
          background: "#fff",
          border: "1px solid var(--line)",
          borderRadius: "14px",
          boxShadow: "0 18px 40px rgba(17,26,58,.12)",
          padding: "8px",
          zIndex: 50,
        }}
      >
        <div className="who">
          <b>{userName || "Logged-in User"}</b>
          <div style={{ color: "var(--mut)", fontSize: "11.5px" }}>
            Employee
          </div>
        </div>

        {/* <MenuItem>
          <a href="/profile" className="menu-item">
            <User className="i" /> My Profile
          </a>
        </MenuItem>

        <MenuItem>
          <a href="/change-password" className="menu-item">
            <Lock className="i" /> Change Password
          </a>
        </MenuItem> */}

        {/* Separator line */}
        <div
          style={{ height: "1px", background: "var(--line)", margin: "6px 0" }}
        ></div>

        <MenuItem>
          <button
            onClick={handleLogout}
            className="menu-item"
            style={{ width: "100%", textAlign: "left" }}
          >
            <LogOut className="i" style={{ color: "var(--bad)" }} />
            <span style={{ color: "var(--bad)" }}>Logout</span>
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
};

export default SecondDropdown;
