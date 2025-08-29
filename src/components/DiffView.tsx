import { forwardRef } from "react";
import { DiffRow } from "@/lib/diffUtils";

interface DiffViewProps {
  diffRows: DiffRow[];
}

export const DiffView = forwardRef<HTMLDivElement, DiffViewProps>(
  ({ diffRows }, ref) => {
    return (
      <div ref={ref} className="rounded border">
        <div className="p-3 font-mono text-sm overflow-auto">
          <div className="grid grid-cols-[auto_1fr_auto_1fr] gap-x-4">
            {diffRows.map((row, idx) => {
              const originalBg = row.type === "del" ? "bg-red-50" : row.type === "context" ? "" : "bg-neutral-50";
              const changedBg = row.type === "add" ? "bg-green-50" : row.type === "context" ? "" : "bg-neutral-50";
              const originalBorder = row.type === "del" ? "border-l-2 border-red-400" : "border-l-2 border-transparent";
              const changedBorder = row.type === "add" ? "border-l-2 border-green-400" : "border-l-2 border-transparent";
              
              return (
                <div key={idx} className="contents">
                  {/* Original line number */}
                  <div className={`text-right pr-2 text-neutral-500 select-none ${originalBg} ${originalBorder} py-1`}>
                    {row.originalLine ?? ""}
                  </div>
                  {/* Original content */}
                  <div className={`${originalBg} ${originalBorder} px-2 py-1`}>
                    <span className="whitespace-pre-wrap">
                      {row.originalSegments.length === 0 ? (
                        "\u00A0"
                      ) : (
                        row.originalSegments.map((seg, sIdx) => {
                          if (seg.kind === "equal") {
                            return (
                              <span key={sIdx} className="text-neutral-800">
                                {seg.text}
                              </span>
                            );
                          }
                          // delete
                          return (
                            <mark key={sIdx} className="bg-red-200/70 text-red-900 rounded-sm">
                              {seg.text}
                            </mark>
                          );
                        })
                      )}
                    </span>
                  </div>
                  {/* Changed line number */}
                  <div className={`text-right pr-2 text-neutral-500 select-none ${changedBg} ${changedBorder} py-1`}>
                    {row.changedLine ?? ""}
                  </div>
                  {/* Changed content */}
                  <div className={`${changedBg} ${changedBorder} px-2 py-1`}>
                    <span className="whitespace-pre-wrap">
                      {row.changedSegments.length === 0 ? (
                        "\u00A0"
                      ) : (
                        row.changedSegments.map((seg, sIdx) => {
                          if (seg.kind === "equal") {
                            return (
                              <span key={sIdx} className="text-neutral-800">
                                {seg.text}
                              </span>
                            );
                          }
                          // insert
                          return (
                            <mark key={sIdx} className="bg-green-200/70 text-green-900 rounded-sm">
                              {seg.text}
                            </mark>
                          );
                        })
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

DiffView.displayName = "DiffView";
