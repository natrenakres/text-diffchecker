'use client';
import { exportDiffToPDF } from "@/lib/pdfExport";

interface SideMenuProps {
  isExporting: boolean;
  setIsExporting: (exporting: boolean) => void;
  diffContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function SideMenu({ isExporting, setIsExporting, diffContainerRef }: SideMenuProps) {
  const handleExportPDF = async () => {
    if (!diffContainerRef.current) return;
    
    setIsExporting(true);
    try {
      await exportDiffToPDF(diffContainerRef.current);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-48 flex-shrink-0">
      <div className="sticky top-6 space-y-3">
        <button
          className="w-full rounded border border-neutral-300 bg-white text-neutral-700 px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-50"
          onClick={handleExportPDF}
          disabled={isExporting}
        >
          {isExporting ? "Exporting…" : "Export to PDF"}
        </button>
      </div>
    </div>
  );
}
