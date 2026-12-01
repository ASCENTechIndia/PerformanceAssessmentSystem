import { createPortal } from "react-dom";
import {
  X,
  ClipboardList,
  FileText,
  CheckSquare,
  Clock,
  Tag,
  CalendarDays,
  User,
  Download,
  Paperclip,
  Info,
} from "lucide-react";
import { useLoader } from "../../../Context/LoaderContext";
import apiClient from "../../../../apiClient";
import { useEffect, useState } from "react";

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};


const getDocumentDetails = (file) => {
  const base64 = file.IMG || file.base64 || file.DOCUMENTBASE64 || "";

  return {
    attachmentId: file.ATTACHMENT_ID || "",
    fileName: file.FILENAME || file.fileName || file.DOCUMENTNAME || "document",
    fileType: file.FILETYPE || file.fileType || file.DOCUMENTTYPE || "application/octet-stream",
    base64: base64.includes(",") ? base64.split(",")[1] : base64,
  };
};

const getDocumentUrl = (file) => {
  const document = getDocumentDetails(file);

  if (!document.base64) return "";

  return `data:${document.fileType};base64,${document.base64}`;
};


const ViewTaskModal = ({ open, task, onClose }) => {
  if (!open || !task) return null;

  const { setLoading } = useLoader();
  const [documentData, setDocumentData] = useState([]);

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* small helper for the meta tiles */
  const metaTileStyle = {
    flex: "1 1 calc(50% - 6px)",
    minWidth: 160,
    padding: 12,
    borderRadius: 10,
    background: "var(--surf2, #f8fafc)",
    border: "1px solid var(--line, #e2e8f0)",
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  };
  const metaIconStyle = {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: "#dbeafe",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  };
  const metaLabelStyle = {
    fontSize: 10.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: ".04em",
    color: "var(--mut, #64748b)",
    margin: 0,
  };
  const metaValueStyle = {
    fontSize: 13,
    fontWeight: 600,
    color: "var(--txt, #0f172a)",
    margin: "4px 0 0 0",
    lineHeight: 1.35,
    wordBreak: "break-word",
  };

  const documents = task.documents || task.IN_DOCUMENTS || [];
  const documentCount = documents.length;

  const fetchTaskDocuments = async () => {
    try {
      setLoading(true);

      const assignId = task.taskAssignId;

      const response = await apiClient.get(`/getAssignImage?assignId=${assignId}`);

      if (response.success && Array.isArray(response.data) && response.data.length > 0) {
        setDocumentData(response.data);
      } else {
        setDocumentData([]);
      }
    } catch (error) {
      setDocumentData([]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  }


  const downloadTaskDocument = (file) => {
    try {
      const docInfo = getDocumentDetails(file);

      if (!docInfo.base64) {
        console.error("Document Base64 data is missing");
        return;
      }

      const byteCharacters = atob(docInfo.base64);
      const byteArray = new Uint8Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteArray[i] = byteCharacters.charCodeAt(i);
      }

      const blob = new Blob([byteArray], {
        type: docInfo.fileType,
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = docInfo.fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Document download failed:", error);
    }
  };


  useEffect(() => {
    if (task) {
      fetchTaskDocuments();
    }
  }, [task]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
      >
        <form className="step show" onSubmit={(e) => e.preventDefault()}>
          {/* ────── HEADER ────── */}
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
                  <ClipboardList size={24} />
                </div>
                <div>
                  <h2>Task Details</h2>
                  <div className="ms">Full overview of Task #{task.id}</div>
                </div>
              </div>
            </div>
          </div>

          {/* ────── BODY ────── */}
          <div className="mb c3 max-h-[70vh] overflow-y-auto">
            {/* 1. Hero summary card (title + status pill) */}
            <div className="tsum full" style={{ alignItems: "flex-start" }}>
              <div className="ti2">
                <ClipboardList size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b
                  style={{
                    fontSize: 15,
                    display: "block",
                    lineHeight: 1.4,
                    wordBreak: "break-word",
                  }}
                >
                  {task.title}
                </b>
                <div className="chips" style={{ marginTop: 6 }}>
                  <span className="chip">
                    <Tag size={12} />
                    <span>{task.taskType || "—"}</span>
                  </span>
                  <span className="chip">
                    <Clock size={12} />
                    <span>Expected {task.expectedDuration} days</span>
                  </span>
                </div>
              </div>
              <span
                className="pill np"
                style={{
                  backgroundColor: task.bgColor || "#e2e8f0",
                  color: task.foreColor || "#334155",
                  padding: "6px 12px",
                  flexShrink: 0,
                }}
              >
                {task.statusName || "—"}
              </span>
            </div>

            {/* 2. Meta tiles: Created On / Assign To / Assign By */}
            <div className="sec2 full">OVERVIEW</div>
            <div
              className="full"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <div style={metaTileStyle}>
                <div style={metaIconStyle}>
                  <CalendarDays size={14} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={metaLabelStyle}>Created On</p>
                  <p style={metaValueStyle}>{formatDate(task.createdAt)}</p>
                </div>
              </div>

              <div style={metaTileStyle}>
                <div style={metaIconStyle}>
                  <User size={14} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={metaLabelStyle}>Assign To</p>
                  <p style={metaValueStyle}>
                    {task.assignTo || (
                      <span
                        style={{ color: "var(--mut)", fontStyle: "italic" }}
                      >
                        Unassigned
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div style={metaTileStyle}>
                <div style={metaIconStyle}>
                  <User size={14} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={metaLabelStyle}>Assign By</p>
                  <p style={metaValueStyle}>{task.assignBy || "—"}</p>
                </div>
              </div>
            </div>

            {/* 3. Description */}
            <div className="sec2 full">DESCRIPTION</div>
            <div
              className="full"
              style={{
                padding: 14,
                borderRadius: 10,
                background: "var(--surf2, #f8fafc)",
                border: "1px solid var(--line, #e2e8f0)",
                fontSize: 13,
                lineHeight: 1.65,
                color: "var(--txt, #0f172a)",
                whiteSpace: "pre-wrap",
                marginBottom: 14,
              }}
            >
              {task.description || (
                <span style={{ color: "var(--mut)", fontStyle: "italic" }}>
                  No description provided.
                </span>
              )}
            </div>

            {/* 4. Completion Criteria */}
            <div className="sec2 full">COMPLETION CRITERIA</div>
            <div
              className="full"
              style={{
                padding: 14,
                borderRadius: 10,
                background: "var(--surf2, #f8fafc)",
                border: "1px solid var(--line, #e2e8f0)",
                fontSize: 13,
                lineHeight: 1.65,
                color: "var(--txt, #0f172a)",
                whiteSpace: "pre-wrap",
                marginBottom: 14,
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <CheckSquare
                size={16}
                style={{ color: "#10b981", flexShrink: 0, marginTop: 2 }}
              />
              <span style={{ flex: 1 }}>
                {task.completionCriteria || (
                  <span style={{ color: "var(--mut)", fontStyle: "italic" }}>
                    No specific criteria provided.
                  </span>
                )}
              </span>
            </div>


            {/* 5. Attached Documents */}
            <div className="sec2 full">
              ATTACHED DOCUMENTS

              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: "var(--mut)",
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                {documentData.length} file(s)
              </span>
            </div>

            {documentData.length > 0 ? (
              <div
                className="full"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {documentData.map((file, index) => {
                  const docInfo = getDocumentDetails(file);
                  const imageUrl = getDocumentUrl(file);

                  const isImage = docInfo.fileType.startsWith("image/");

                  const isPdf =
                    docInfo.fileType === "application/pdf" ||
                    docInfo.fileName.toLowerCase().endsWith(".pdf");

                  const pdfUrl = isPdf
                    ? `data:application/pdf;base64,${docInfo.base64}`
                    : "";

                  return (
                    <div
                      key={docInfo.attachmentId || index}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: "1px solid var(--line, #e2e8f0)",
                        background: "var(--surf2, #f8fafc)",
                      }}
                    >
                      {/* File Name and Download */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          marginBottom: 12,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              background: "#dbeafe",
                              color: "#2563eb",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <FileText size={17} />
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <p
                              style={{
                                margin: 0,
                                fontSize: 13,
                                fontWeight: 600,
                                color: "var(--txt)",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {docInfo.fileName}
                            </p>

                            <p
                              style={{
                                margin: "3px 0 0",
                                fontSize: 11,
                                color: "var(--mut)",
                              }}
                            >
                              {docInfo.fileType}
                            </p>
                          </div>
                        </div>

                        {/* Download Button */}
                        <button
                          type="button"
                          onClick={() => downloadTaskDocument(file)}
                          className="btn"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            flexShrink: 0,
                          }}
                          title="Download document"
                        >
                          <Download size={14} />
                          <span>Download</span>
                        </button>
                      </div>

                      {/* Document Preview */}

                      {isImage && imageUrl ? (
                        // Image Preview
                        <div
                          style={{
                            width: "100%",
                            borderRadius: 10,
                            overflow: "hidden",
                            border: "1px solid var(--line, #e2e8f0)",
                            background: "#fff",
                            display: "flex",
                            justifyContent: "center",
                            padding: 8,
                          }}
                        >
                          <img
                            src={imageUrl}
                            alt={docInfo.fileName}
                            style={{
                              maxWidth: "100%",
                              maxHeight: 350,
                              objectFit: "contain",
                              borderRadius: 6,
                            }}
                          />
                        </div>
                      ) : isPdf && pdfUrl ? (
                        // PDF Preview
                        <div
                          style={{
                            width: "100%",
                            height: 450,
                            borderRadius: 10,
                            overflow: "hidden",
                            border: "1px solid var(--line, #e2e8f0)",
                            background: "#fff",
                          }}
                        >
                          <iframe
                            src={pdfUrl}
                            title={docInfo.fileName}
                            width="100%"
                            height="100%"
                            style={{
                              border: "none",
                            }}
                          />
                        </div>
                      ) : (
                        // Unsupported File Preview
                        <div
                          style={{
                            padding: 20,
                            textAlign: "center",
                            background: "#fff",
                            borderRadius: 8,
                            border: "1px dashed var(--line, #cbd5e1)",
                            color: "var(--mut)",
                            fontSize: 12,
                          }}
                        >
                          Preview is not available for this file type.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="full"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 24,
                  borderRadius: 10,
                  border: "1px dashed var(--line, #cbd5e1)",
                  background: "var(--surf2, #f8fafc)",
                }}
              >
                <FileText size={24} style={{ color: "var(--mut)" }} />

                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "var(--mut)",
                  }}
                >
                  No documents attached
                </p>

                <p
                  style={{
                    margin: "2px 0 0",
                    fontSize: 11,
                    color: "var(--mut)",
                  }}
                >
                  No documents were uploaded for this task.
                </p>
              </div>
            )}


            {/* subtle info note at bottom (matches .note style of other modals) */}
            <div className="note full" style={{ marginTop: 14 }}>
              <span className="lic">
                <Info size={16} />
              </span>
              <span>
                This task is <b>{task.statusName || "in progress"}</b> and was
                created on <b>{formatDate(task.createdAt)}</b>.
              </span>
            </div>
          </div>

          {/* ────── FOOTER ────── */}
          <div className="mf">
            <span className="req">&nbsp;</span>
            <div className="acts">
              <button type="button" className="btn p" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default ViewTaskModal;
