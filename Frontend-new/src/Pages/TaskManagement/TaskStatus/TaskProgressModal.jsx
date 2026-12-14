import { useState, useEffect } from "react";
import {
  X,
  FileText,
  Download,
  MessageSquare,
  Calendar,
  Info,
  ClipboardList,
  Paperclip,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "../../../../apiClient";
import { useAlert } from "../../../Context/AlertContext";

// ext -> MIME type
const MIME_MAP = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

// Normalise FILETYPE / FILENAME into a clean extension: "jpg", "png", "pdf" ...
const getExt = (att) => {
  let raw = String(att?.FILETYPE || "")
    .trim()
    .toLowerCase();
  if (!raw && att?.FILENAME)
    raw = att.FILENAME.split(".").pop().trim().toLowerCase();
  raw = raw.replace(/^\./, "").replace(/^(image|application)\//, "");
  if (raw === "jpe") return "jpg";
  return raw;
};

// base64 string (or Buffer-JSON from node) -> Blob
const toBlob = (img, mime) => {
  let bytes;
  if (typeof img === "string") {
    const clean = img.replace(/^data:.*?;base64,/, "").replace(/\s/g, "");
    const bin = atob(clean);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else if (img && Array.isArray(img.data)) {
    bytes = new Uint8Array(img.data);
  } else {
    throw new Error("Unsupported file data format");
  }
  return new Blob([bytes], { type: mime });
};

const TaskProgressModal = ({ open, data, onClose }) => {
  const [attachment, setAttachment] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const { showALert } = useAlert();

  // Fetch attachment details when modal opens
  useEffect(() => {
    if (!open || !data?.ATTACHMENT_ID) {
      setAttachment(null);
      return;
    }

    const fetchAttachment = async () => {
      setLoadingFile(true);
      try {
        const res = await apiClient.get(
          `/getAttachmentDetails?attachmentId=${data.ATTACHMENT_ID}&progressId=${data.TASKPROGRESS_ID}`,
        );
        if (res.success && res.data.length > 0) {
          setAttachment(res.data[0]);
        }
      } catch (err) {
        await showALert("Failed to load attachment", "error");
      } finally {
        setLoadingFile(false);
      }
    };

    fetchAttachment();
  }, [open, data]);

  // Build a blob URL from the base64 (and clean it up afterwards)
  useEffect(() => {
    if (!attachment?.IMG) {
      setFileUrl("");
      return;
    }

    let url = "";
    try {
      const mime = MIME_MAP[getExt(attachment)] || "application/octet-stream";
      url = URL.createObjectURL(toBlob(attachment.IMG, mime));
      setFileUrl(url);
    } catch (err) {
      console.error("Could not decode attachment:", err);
      setFileUrl("");
    }

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [attachment]);

  if (!open || !data) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const ext = getExt(attachment);
  const isPdf = ext === "pdf";
  const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="modal relative"
        style={{ maxHeight: "90vh", maxWidth: 720 }}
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
                  <h2>Task Progress Details</h2>
                  <div className="ms">
                    Progress Id: {data.TASKPROGRESS_ID} · Assign Id:{" "}
                    {data.TASKASSIGNID}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ────── BODY ────── */}
          <div className="mb c3 max-h-[70vh] overflow-y-auto">
            {/* Meta row */}
            <div
              className="ok full"
              style={{ display: "flex", gap: 20, flexWrap: "wrap" }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12.5,
                  color: "var(--txt)",
                }}
              >
                <Calendar size={15} style={{ color: "var(--mut)" }} />
                <b>Date:</b> {formatDate(data.ACTIONDATE)}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12.5,
                  color: "var(--txt)",
                }}
              >
                <Info size={15} style={{ color: "var(--mut)" }} />
                <b>Status:</b>{" "}
                <span
                  className="pill np"
                  style={{
                    backgroundColor: data.BGCOLOR || "#e2e8f0",
                    color: data.FORECOLOR || "#334155",
                    marginLeft: 2,
                  }}
                >
                  {data.STATUSNAME}
                </span>
              </span>
            </div>

            {/* Task Title */}
            <div className="sec2 full">TASK TITLE</div>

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
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {data.TASK_TITLE || "No task title available."}
            </div>

            {/* Remarks */}
            <div className="sec2 full">REMARKS / COMMENTS</div>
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
              <MessageSquare
                size={16}
                style={{ color: "var(--mut)", flexShrink: 0, marginTop: 2 }}
              />
              <span style={{ flex: 1 }}>
                {data.ACTIONREMARK || (
                  <span style={{ color: "var(--mut)", fontStyle: "italic" }}>
                    No remarks provided.
                  </span>
                )}
              </span>
            </div>

            {/* Attachment */}
            {data.ATTACHMENT_ID && (
              <>
                <div className="sec2 full">ATTACHMENT</div>

                {loadingFile ? (
                  <div
                    className="full"
                    style={{
                      padding: 16,
                      borderRadius: 10,
                      border: "1px solid var(--line, #e2e8f0)",
                      background: "var(--surf2, #f8fafc)",
                      fontSize: 12,
                      color: "var(--mut)",
                      textAlign: "center",
                    }}
                  >
                    Loading attachment…
                  </div>
                ) : attachment ? (
                  <div
                    className="full"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {/* File header card */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid var(--line, #e2e8f0)",
                        background: "var(--surf2, #f8fafc)",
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
                          <FileText size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: "var(--txt)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={attachment.FILENAME}
                          >
                            {attachment.FILENAME}
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0 0",
                              fontSize: 10.5,
                              color: "var(--mut)",
                              textTransform: "uppercase",
                              letterSpacing: ".03em",
                            }}
                          >
                            {ext}
                          </p>
                        </div>
                      </div>

                      {fileUrl && (
                        <a
                          href={fileUrl}
                          download={attachment.FILENAME}
                          className="btn p"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            flexShrink: 0,
                            textDecoration: "none",
                          }}
                        >
                          <Download size={14} />
                          Download
                        </a>
                      )}
                    </div>

                    {/* Preview */}
                    <div
                      style={{
                        borderRadius: 10,
                        overflow: "hidden",
                        border: "1px solid var(--line, #e2e8f0)",
                        background: "#f1f5f9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 200,
                      }}
                    >
                      {!fileUrl ? (
                        <div
                          style={{
                            textAlign: "center",
                            color: "var(--mut)",
                            fontSize: 12.5,
                            padding: 16,
                          }}
                        >
                          File data could not be read.
                        </div>
                      ) : isImage ? (
                        <img
                          src={fileUrl}
                          alt={attachment.FILENAME}
                          style={{
                            maxHeight: 300,
                            width: "auto",
                            objectFit: "contain",
                            display: "block",
                          }}
                        />
                      ) : isPdf ? (
                        <iframe
                          src={fileUrl}
                          title={attachment.FILENAME}
                          style={{
                            width: "100%",
                            height: 300,
                            border: "none",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            textAlign: "center",
                            color: "var(--mut)",
                            fontSize: 12.5,
                            padding: 16,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <AlertTriangle
                            size={20}
                            style={{ color: "#f59e0b" }}
                          />
                          Preview not available for this file type. Please
                          download.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className="full"
                    style={{
                      padding: 16,
                      borderRadius: 10,
                      border: "1px solid var(--line, #e2e8f0)",
                      background: "var(--surf2, #f8fafc)",
                      fontSize: 12,
                      color: "var(--mut)",
                      textAlign: "center",
                    }}
                  >
                    Attachment could not be loaded.
                  </div>
                )}
              </>
            )}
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
    </div>
  );
};

export default TaskProgressModal;
