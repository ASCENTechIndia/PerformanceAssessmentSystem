
import {
    createContext,
    useCallback,
    useContext,
    useState,
    useRef,
} from "react";

import {
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    Info,
    X,
} from "lucide-react";

const AlertContext = createContext(null);

const alertConfig = {
    success: {
        icon: CheckCircle2,
        title: "Success",
        color: "#16a34a",
        background: "#dcfce7",
        gradient: "linear-gradient(135deg, #15803d, #22c55e)",
    },
    error: {
        icon: AlertCircle,
        title: "Error",
        color: "#dc2626",
        background: "#fee2e2",
        gradient: "linear-gradient(135deg, #b91c1c, #ef4444)",
    },
    warning: {
        icon: AlertTriangle,
        title: "Warning",
        color: "#d97706",
        background: "#fef3c7",
        gradient: "linear-gradient(135deg, #d97706, #facc15)",
    },
    info: {
        icon: Info,
        title: "Information",
        color: "#2563eb",
        background: "#dbeafe",
        gradient: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
    },
};

export const AlertProvider = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("success");

    const resolveRef = useRef(null);

    const showAlert = useCallback(
        (customMessage, customType = "success", customTitle = "") => {
            // Resolve any previous pending alert
            resolveRef.current?.();

            const config = alertConfig[customType] || alertConfig.info;

            setMessage(customMessage);
            setType(alertConfig[customType] ? customType : "info");
            setTitle(customTitle || config.title);
            setIsOpen(true);

            return new Promise((resolve) => {
                resolveRef.current = resolve;
            });
        },
        []
    );

    const closeAlert = useCallback(() => {
        setIsOpen(false);

        resolveRef.current?.();
        resolveRef.current = null;
    }, []);

    const config = alertConfig[type];
    const Icon = config.icon;

    return (
        <AlertContext.Provider value={{ showAlert, closeAlert }}>
            {children}

            {isOpen && (
                <div
                    className="ov show"
                    style={{ zIndex: 99999 }}
                >
                    <div
                        className="modal"
                        style={{ maxWidth: "450px" }}
                    >
                        {/* Header */}
                        <div
                            className="mh"
                            style={{
                                background: config.gradient,
                            }}
                        >
                            <div className="flex justify-between items-center">
                                <div className="flex gap-2 items-center">
                                    <div
                                        className="hic"
                                        style={{
                                            background: "rgba(255,255,255,0.2)",
                                        }}
                                    >
                                        <Icon size={24} />
                                    </div>

                                    <div>
                                        <h2>{title}</h2>
                                        {/* <div className="ms">
                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </div> */}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeAlert}
                                    aria-label="Close"
                                    style={{
                                        background: "rgba(255,255,255,0.15)",
                                        borderRadius: "9px",
                                        padding: "6px",
                                        color: "#fff",
                                        border: "none",
                                        cursor: "pointer",
                                    }}
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div
                            className="mb"
                            style={{
                                padding: "24px",
                                display: "block",
                            }}
                        >
                            <div className="flex gap-3 items-center">
                                <div
                                    style={{
                                        background: config.background,
                                        color: config.color,
                                        padding: "10px",
                                        borderRadius: "50%",
                                        flexShrink: 0,
                                    }}
                                >
                                    <Icon size={22} />
                                </div>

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
                        </div>

                        {/* Footer */}
                        <div className="mf">
                            <div className="acts">
                                <button
                                    type="button"
                                    onClick={closeAlert}
                                    className="btn"
                                    style={{
                                        background: config.gradient,
                                        color: "white"
                                    }}
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AlertContext.Provider>
    );
};

export const useAlert = () => {
    const context = useContext(AlertContext);

    if (!context) {
        throw new Error("useAlert must be used within AlertProvider");
    }

    return context;
};
