import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FileText } from "lucide-react";
import { toast } from "sonner";

const ExportPDFButton = ({
  columns = [],
  rows = [],
  fileName = "export.pdf",
  title = "Report",
  subtitle = "",
  disabled = false,
  label = "Export PDF",
  className = "tar-btn tar-btn-pdf",
  headColor = [79, 70, 229], // Indigo theme
}) => {
  const handleClick = () => {
    if (!rows || !rows.length) {
      toast.error("No records available to export");
      return;
    }

    try {
      const doc = new jsPDF("landscape");

      // Title
      doc.setFontSize(16);
      doc.text(title, 14, 15);

      // Subtitle
      if (subtitle) {
        doc.setFontSize(10);
        doc.text(subtitle, 14, 23);
      }

      // Table
      autoTable(doc, {
        startY: subtitle ? 30 : 22,
        head: [columns],
        body: rows,
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 3,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: headColor,
          textColor: 255,
        },
        margin: { left: 10, right: 10 },
      });

      doc.save(fileName);
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || !rows?.length}
      className={className}
    >
      <FileText size={17} />
      {label}
    </button>
  );
};

export default ExportPDFButton;
