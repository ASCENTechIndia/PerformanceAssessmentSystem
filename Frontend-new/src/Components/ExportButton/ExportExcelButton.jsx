import * as XLSX from "xlsx";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

const ExportExcelButton = ({
  data = [],
  fileName = "export.xlsx",
  sheetName = "Sheet1",
  disabled = false,
  label = "Export Excel",
  className = "tar-btn tar-btn-excel",
}) => {
  const handleClick = () => {
    if (!data || !data.length) {
      toast.error("No records available to export");
      return;
    }

    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error("Excel export error:", error);
      toast.error("Failed to export Excel");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || !data?.length}
      className={className}
    >
      <FileSpreadsheet size={17} />
      {label}
    </button>
  );
};

export default ExportExcelButton;
