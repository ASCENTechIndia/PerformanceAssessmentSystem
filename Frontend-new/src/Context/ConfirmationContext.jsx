import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { AlertTriangle, X } from "lucide-react";

const ConfirmationContext = createContext(null);

export const ConfirmationProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("Are you sure?");
  const [title, setTitle] = useState("Confirm Action");

  const resolveRef = useRef(null);

  const confirmAction = useCallback(
    (customMessage = "Are you sure?", customTitle = "Confirm Action") => {
      // Resolve any previous pending confirmation
      resolveRef.current?.(false);

      setMessage(customMessage);
      setTitle(customTitle);
      setIsOpen(true);

      return new Promise((resolve) => {
        resolveRef.current = resolve;
      });
    },
    [],
  );

  const handleConfirm = () => {
    setIsOpen(false);
    resolveRef.current?.(true);
    resolveRef.current = null;
  };

  const handleCancel = () => {
    setIsOpen(false);
    resolveRef.current?.(false);
    resolveRef.current = null;
  };

  return (
    <ConfirmationContext.Provider value={{ confirmAction }}>
      {children}

      {isOpen && (
        <div className="ov show" onClick={handleCancel}>
          {/* Modal Panel */}
          <div className="modal" style={{ maxWidth: "450px" }}>
            {/* Header (Using new .mh class) */}
            <div className="mh">
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <div
                    className="hic"
                    style={{ background: "rgba(255,255,255,0.15)" }}
                  >
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h2>{title}</h2>
                    <div className="ms">Please confirm your action</div>
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    style={{
                      background: "rgba(255, 255, 255, 0.15)",
                      borderRadius: "9px",
                      padding: "6px",
                    }}
                    onClick={handleCancel}
                    aria-label="Close"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Body (Using new .mb class) */}
            <div className="mb" style={{ padding: "24px", display: "block" }}>
              <p
                style={{
                  fontSize: "14.5px",
                  color: "var(--txt)",
                  lineHeight: "1.6",
                  fontWeight: "500",
                }}
              >
                {message}
              </p>
            </div>

            {/* Footer (Using new .mf class) */}
            <div className="mf">
              <div className="acts">
                <button type="button" onClick={handleCancel} className="btn">
                  Cancel
                </button>

                <button type="button" onClick={handleConfirm} className="btn p">
                  Yes, Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ConfirmationContext.Provider>
  );
};

export const useConfirmation = () => {
  const context = useContext(ConfirmationContext);

  if (!context) {
    throw new Error("useConfirmation must be used within ConfirmationProvider");
  }

  return context;
};
