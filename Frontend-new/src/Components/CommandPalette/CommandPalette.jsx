import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import { ALL_NAV } from "../../Config/menuConfig";
import { useLocalStorage } from "../../Hooks/useLocalStorage";

const CommandPalette = ({ open, onOpenChange }) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [recentIds, setRecentIds] = useLocalStorage("pas.command.recents", []);

  /* Build the list: recents first (when no query), then all nav */
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return ALL_NAV.filter(
        (i) =>
          i.label.toLowerCase().includes(q) ||
          (i.group || "").toLowerCase().includes(q),
      );
    }
    const recents = recentIds
      .map((id) => ALL_NAV.find((i) => i.id === id))
      .filter(Boolean)
      .map((i) => ({ ...i, group: `Recent · ${i.group}` }));
    const remaining = ALL_NAV.filter((i) => !recentIds.includes(i.id));
    return [...recents, ...remaining];
  }, [query, recentIds]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => setActiveIndex(0), [query]);

  const selectItem = (item) => {
    if (!item) return;
    if (item.path) {
      navigate(item.path);
      setRecentIds((prev) =>
        [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 5),
      );
    }
    item.onSelect?.();
    onOpenChange(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        selectItem(items[activeIndex]);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, items, activeIndex, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="ov show"
      style={{ alignItems: "flex-start", paddingTop: "10vh" }}
      onClick={(e) => {
        if (e.target.classList.contains("ov")) onOpenChange(false);
      }}
    >
      {/* Panel */}
      <div
        role="dialog"
        aria-label="Command palette"
        className="modal"
        style={{ width: "100%", maxWidth: "650px", marginTop: 0 }}
      >
        {/* Top brand hairline */}
        <div
          style={{ height: "3px", width: "100%", background: "var(--grad)" }}
        />

        {/* Search Input */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div className="iwrap">
            <Search className="i" />
            <input
              ref={inputRef}
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pages, actions, or jump to…"
              style={{ paddingRight: "60px" }}
            />
            <kbd
              style={{
                position: "absolute",
                right: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: "10px",
                padding: "2px 6px",
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "6px",
                color: "var(--mut)",
              }}
            >
              ESC
            </kbd>
          </div>
        </div>

        {/* Results */}
        <div style={{ maxHeight: "50vh", overflowY: "auto", padding: "12px" }}>
          {items.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 20px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "var(--bg)",
                  display: "grid",
                  placeItems: "center",
                  marginBottom: "12px",
                }}
              >
                <Search size={24} style={{ color: "var(--mut2)" }} />
              </div>
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "var(--txt)",
                }}
              >
                No results for "{query}"
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: "var(--mut)",
                  marginTop: "4px",
                }}
              >
                Try a different term
              </p>
            </div>
          ) : (
            <ul
              style={{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              {items.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectItem(item)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        textAlign: "left",
                        background: isActive ? "var(--priL)" : "transparent",
                        color: isActive ? "var(--pri)" : "var(--txt)",
                        transition: "all 0.1s ease",
                      }}
                    >
                      <span
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "8px",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                          background: isActive ? "var(--card)" : "var(--bg)",
                          color: isActive ? "var(--pri)" : "var(--mut)",
                          boxShadow: isActive
                            ? "0 2px 6px rgba(79,70,229,.15)"
                            : "none",
                        }}
                      >
                        {Icon ? (
                          <Icon size={16} />
                        ) : (
                          <span
                            style={{
                              width: "4px",
                              height: "4px",
                              borderRadius: "50%",
                              background: "currentColor",
                            }}
                          />
                        )}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            display: "block",
                            fontSize: "13.5px",
                            fontWeight: "600",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.label}
                        </span>
                        {item.group && (
                          <span
                            style={{
                              display: "block",
                              fontSize: "11px",
                              color: isActive ? "var(--pri)" : "var(--mut)",
                              opacity: isActive ? 0.8 : 1,
                              marginTop: "1px",
                            }}
                          >
                            {item.group}
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <ArrowRight
                          size={16}
                          style={{ color: "var(--pri)", flexShrink: 0 }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div
          className="foot"
          style={{ padding: "12px 20px", background: "var(--bg)" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              fontSize: "11px",
              color: "var(--mut)",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <kbd
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                ↑
              </kbd>
              <kbd
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                ↓
              </kbd>
              <span style={{ marginLeft: "4px" }}>navigate</span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <kbd
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                ↵
              </kbd>
              <span>select</span>
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "11px",
              color: "var(--pri)",
              fontWeight: "700",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--pri)",
              }}
            />
            PAS Command
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
