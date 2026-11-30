import { useState, useEffect } from "react";
import Navbar from "../HOC/Navbar/Navbar";
import Header from "../HOC/Header/Header";
import CommandPalette from "../Components/CommandPalette/CommandPalette";
import { useLocalStorage } from "../Hooks/useLocalStorage";

const Layout = ({ title, breadcrumb, children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useLocalStorage(
    "pas.sidebar.collapsed",
    false,
  );
  const [paletteOpen, setPaletteOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 900) setIsMobileOpen((v) => !v);
    else setIsCollapsed((v) => !v);
  };

  useEffect(() => {
    if (isCollapsed) {
      document.body.classList.add("side-collapsed");
    } else {
      document.body.classList.remove("side-collapsed");
    }
  }, [isCollapsed]);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.classList.add("side-open");
    } else {
      document.body.classList.remove("side-open");
    }
  }, [isMobileOpen]);

  /* Global hotkeys: ⌘K / Ctrl+K opens palette; [ toggles sidebar */
  useEffect(() => {
    const onKey = (e) => {
      const isMeta = e.metaKey || e.ctrlKey;
      if (isMeta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (
        e.key === "[" &&
        !isMeta &&
        !e.target.closest("input, textarea, [contenteditable]")
      ) {
        e.preventDefault();
        handleToggleSidebar();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app">
      <Navbar
        isOpen={isMobileOpen}
        isCollapsed={isCollapsed}
        onClose={() => setIsMobileOpen(false)}
      />

      {/* Mobile Sidebar Overlay */}
      <div className="scrim" onClick={() => setIsMobileOpen(false)}></div>

      <div className="main">
        <Header
          toggleSidebar={handleToggleSidebar}
          onOpenCommandPalette={() => setPaletteOpen(true)}
        />

        <main className="page">{children}</main>
      </div>

      {/* Global command palette */}
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
};

export default Layout;
