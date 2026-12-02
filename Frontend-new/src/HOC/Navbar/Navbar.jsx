import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LayoutDashboard, Shapes } from "lucide-react";
import { STATIC_MENU, HOME_ITEM } from "../../Config/menuConfig";

const Navbar = ({
  title = "Performance Assessment System",
  isOpen,
  isCollapsed,
  onClose,
}) => {
  const [openSections, setOpenSections] = useState({});
  const { pathname } = useLocation();

  // Auto-open the section containing the active page
  useEffect(() => {
    STATIC_MENU.forEach((section) => {
      const hasActive = section.children?.some(
        (item) => item.PAGEPATH === pathname,
      );
      if (hasActive) {
        setOpenSections((prev) => ({ ...prev, [section.MENUID]: true }));
      }
    });
  }, [pathname]);

  const toggleSection = (menuId) =>
    setOpenSections((prev) => ({ ...prev, [menuId]: !prev[menuId] }));

  return (
    <aside className="side">
      {/* Brand Header */}
      <Link className="brand" to="/dashboard">
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 8px 18px rgba(79,70,229,.3)",
          }}
        >
          <svg
            className="i text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: "24px", height: "24px" }}
          >
            <path d="M12 14 4 6" />
            <path d="M4.34 16a8 8 0 1 1 15.32 0" />
            <circle cx="12" cy="14" r="1" />
          </svg>
        </div>
        <div>
          <b>{title}</b>
          <small>ASSESSMENT SUITE</small>
        </div>
      </Link>

      {/* Home Link */}
      <Link
        className={`nav ${pathname === "/dashboard" ? "on" : ""}`}
        to="/dashboard"
        onClick={onClose}
      >
        <span className="ic">
          <LayoutDashboard className="i" />
        </span>
        Home
      </Link>

      {/* Section Label */}
      {STATIC_MENU.length > 0 && <div className="sec">MODULES</div>}

      {/* Accordion Menu */}
      <div className="nav-list">
        {STATIC_MENU.map((section) => {
          const isOpenSection = openSections[section.MENUID] ?? false;

          // Fallback icon for the section if needed, using Shapes from lucide
          const SectionIcon = section.ICON || Shapes;

          return (
            <div
              key={section.MENUID}
              className={`ngroup ${isOpenSection ? "open" : ""}`}
            >
              {/* Section Header */}
              <button
                className="nav"
                type="button"
                onClick={() => toggleSection(section.MENUID)}
              >
                <span className="ic">
                  <SectionIcon className="i" />
                </span>
                {section.MENUTITLE}
                <span className="ch">
                  <ChevronDown className="i" />
                </span>
              </button>

              {/* Submenu */}
              <div className="sub">
                {(section.children || []).map((item) => (
                  <Link
                    key={item.MENUID}
                    to={item.PAGEPATH || "#"}
                    className={pathname === item.PAGEPATH ? "on" : ""}
                    onClick={onClose}
                  >
                    {item.MENUTITLE}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Version Footer */}
      <div className="ver">© {new Date().getFullYear()} · PAS v1.0.0</div>
    </aside>
  );
};

export default Navbar;
