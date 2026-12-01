import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Network,
  User,
  Clock,
  CalendarDays,
  ChevronDown,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "../../../../apiClient";

const getInitials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 2][0] : "";
  return (first + last).toUpperCase();
};

const walk = (nodes, fn) =>
  nodes.forEach((n) => {
    fn(n);
    walk(n.children || [], fn);
  });

const StatusBadge = ({ name, bg, fg }) => (
  <span
    className="pill np"
    style={{
      backgroundColor: bg || "#f1f5f9",
      color: fg || "#475569",
    }}
  >
    {name || "—"}
  </span>
);

const TreeNode = ({ node, isRoot, isLast, collapsed, onToggle }) => {
  const kids = node.children || [];
  const hasKids = kids.length > 0;
  const isCollapsed = collapsed.has(node.task_id);
  const inactive = node.isactive === "N";

  return (
    <li
      style={{
        position: "relative",
        paddingTop: isRoot ? 0 : 12,
        paddingLeft: isRoot ? 0 : 28,
        listStyle: "none",
      }}
    >
      {/* Connector lines (not for the root) */}
      {!isRoot && (
        <>
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 2,
              background: "var(--line, #cbd5e1)",
              height: isLast ? 39 : "100%",
            }}
          />
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: 38,
              height: 2,
              width: 28,
              background: "var(--line, #cbd5e1)",
            }}
          />
        </>
      )}

      {/* Task card */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          gap: 12,
          padding: 14,
          borderRadius: 12,
          background: "#fff",
          border: isRoot
            ? "1px solid #93c5fd"
            : "1px solid var(--line, #e2e8f0)",
          boxShadow: isRoot
            ? "0 0 0 3px rgba(59,130,246,.12)"
            : "0 1px 2px rgba(15,23,42,.04)",
          opacity: inactive ? 0.6 : 1,
        }}
      >
        {/* Avatar */}
        <div
          title={node.engname}
          style={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 700,
            background: isRoot ? "#2563eb" : "#dbeafe",
            color: isRoot ? "#fff" : "#1d4ed8",
          }}
        >
          {getInitials(node.engname)}
        </div>

        {/* Main info */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              fontWeight: 700,
              lineHeight: 1.35,
              color: "var(--txt)",
            }}
          >
            {node.task_title}
          </p>

          <div
            style={{
              marginTop: 6,
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            <span className="idb" style={{ fontFamily: "monospace" }}>
              Task Id: {node.task_id}
            </span>
            <span
              style={{
                padding: "2px 6px",
                borderRadius: 6,
                background: "#eff6ff",
                color: "#1d4ed8",
                fontSize: 10.5,
                fontWeight: 700,
              }}
            >
              Assign To: {node.assignedtoname}
            </span>
            <span
              style={{
                padding: "2px 6px",
                borderRadius: 6,
                background: "#eff6ff",
                color: "#1d4ed8",
                fontSize: 10.5,
                fontWeight: 700,
              }}
            >
              Level {node.hierarchy_level}
            </span>
            {isRoot && (
              <span
                style={{
                  padding: "2px 6px",
                  borderRadius: 6,
                  background: "#ecfdf5",
                  color: "#047857",
                  fontSize: 10.5,
                  fontWeight: 700,
                }}
              >
                Your task
              </span>
            )}
            {inactive && (
              <span
                style={{
                  padding: "2px 6px",
                  borderRadius: 6,
                  background: "#fef2f2",
                  color: "#dc2626",
                  fontSize: 10.5,
                  fontWeight: 700,
                }}
              >
                Inactive
              </span>
            )}
          </div>

          <div
            style={{
              marginTop: 8,
              display: "flex",
              flexWrap: "wrap",
              gap: "4px 16px",
              fontSize: 12,
              color: "var(--mut)",
            }}
          >
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <User size={13} style={{ color: "var(--mut)" }} />
              {node.engname || "—"}
            </span>
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Clock size={13} style={{ color: "var(--mut)" }} />
              {node.excepteddays ?? "—"}{" "}
              {node.excepteddays === 1 ? "day" : "days"}
            </span>
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <CalendarDays size={13} style={{ color: "var(--mut)" }} />
              {node.insdt ? node.insdt.split(" ")[0] : "—"}
            </span>
          </div>
        </div>

        {/* Right side: status + expand */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 8,
            flexShrink: 1,
            minWidth: 0,
            maxWidth: "130px",
          }}
        >
          <StatusBadge
            name={node.statusname}
            bg={node.bgcolor}
            fg={node.forecolor}
          />

          {hasKids ? (
            <button
              type="button"
              onClick={() => onToggle(node.task_id)}
              aria-expanded={!isCollapsed}
              className="ab"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                width: "100%",
                maxWidth: "130px",
                minWidth: 0,
                boxSizing: "border-box",
                padding: "6px 8px",
                fontSize: "11px",
                fontWeight: 600,
                whiteSpace: "normal",
                overflowWrap: "anywhere",
                textAlign: "center",
                borderRadius: "6px",
                cursor: "pointer",
                lineHeight: 1.3,
              }}
            >
              <span style={{ minWidth: 0 }}>
                {kids.length} Subtask{kids.length !== 1 ? "s" : ""}
              </span>

              <ChevronDown
                size={14}
                style={{
                  flexShrink: 0,
                  transition: "transform 0.2s ease",
                  transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                }}
              />
            </button>
          ) : (
            <span
              style={{
                fontSize: "10.5px",
                fontWeight: 600,
                color: "var(--mut)",
                textAlign: "right",
              }}
            >
              Not sub-divided
            </span>
          )}
        </div>
      </div>

      {/* Children */}
      {hasKids && !isCollapsed && (
        <ul style={{ marginLeft: 20, padding: 0 }}>
          {kids.map((child, i) => (
            <TreeNode
              key={child.task_id}
              node={child}
              isRoot={false}
              isLast={i === kids.length - 1}
              collapsed={collapsed}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

const TaskHierarchyModal = ({ open, taskId, onClose }) => {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(new Set());

  useEffect(() => {
    if (!open || !taskId) return;
    let cancelled = false;

    const fetchHierarchy = async () => {
      setLoading(true);
      setTree([]);
      setCollapsed(new Set());
      try {
        const res = await apiClient.get(
          `/getHierarchyViewData?taskId=${taskId}`,
        );
        if (cancelled) return;
        setTree(res.success && Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!cancelled) toast.error("Failed to load task hierarchy");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHierarchy();
    return () => {
      cancelled = true;
    };
  }, [open, taskId]);

  // Lock page scroll + close on Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Summary numbers
  const stats = useMemo(() => {
    let total = 0;
    let maxLevel = 0;
    const people = new Set();
    const collapsible = [];

    walk(tree, (n) => {
      total += 1;
      maxLevel = Math.max(maxLevel, n.hierarchy_level || 1);
      if (n.engname) people.add(n.engname);
      if (n.children?.length && (n.hierarchy_level || 1) > 1) {
        collapsible.push(n.task_id);
      }
    });

    return { total, maxLevel, people: people.size, collapsible };
  }, [tree]);

  const toggleNode = (id) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative flex flex-col"
        style={{
          maxWidth: 900,
          width: "100%",
          height: "700px",
          maxHeight: "90vh",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mh" style={{ flexShrink: 0 }}>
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
                <Network size={24} />
              </div>
              <div>
                <h2>Task Hierarchy</h2>
                <div className="ms">
                  See how task #{taskId} was assigned and sub-divided
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div
          className="mb"
          style={{
            padding: 20,
            overflowY: "auto",
            display: 'block',
            background: "var(--surf2, #f8fafc)",
          }}
        >
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    height: 84,
                    borderRadius: 12,
                    background: "#e5e7eb",
                    opacity: 0.6,
                    marginLeft: i === 0 ? 0 : 48,
                  }}
                />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 28,
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: "#f1f5f9",
                  color: "var(--mut)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Inbox size={22} />
              </div>
              <b style={{ fontSize: 13, color: "var(--txt)" }}>
                No hierarchy found
              </b>
              <span style={{ fontSize: 11.5, color: "var(--mut)" }}>
                This task has not been assigned or sub-divided yet.
              </span>
            </div>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {tree.map((root) => (
                <TreeNode
                  key={root.task_id}
                  node={root}
                  isRoot
                  isLast
                  collapsed={collapsed}
                  onToggle={toggleNode}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div
          className="mf"
          style={{
            marginTop: "auto",
            flexShrink: 0,
          }}
        >
          <span className="req">&nbsp;</span>

          <div className="acts">
            <button type="button" className="btn p" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default TaskHierarchyModal;
