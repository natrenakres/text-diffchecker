"use client";

import { useCallback, useMemo, useState, useRef } from "react";
import { TextInput } from "@/components/TextInput";
import { DiffView } from "@/components/DiffView";
import { SideMenu } from "@/components/SideMenu";
import { useFileUpload } from "@/hooks/useFileUpload";
import { computeDiff, DiffRow } from "@/lib/diffUtils";

export default function Home() {
  const [originalText, setOriginalText] = useState("");
  const [changedText, setChangedText] = useState("");
  const [originalFilename, setOriginalFilename] = useState<string | undefined>(undefined);
  const [changedFilename, setChangedFilename] = useState<string | undefined>(undefined);
  const [diffRows, setDiffRows] = useState<DiffRow[]>([]);
  const [isDiffing, setIsDiffing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const diffContainerRef = useRef<HTMLDivElement>(null);
  const { onFileUpload } = useFileUpload();

  const canDiff = useMemo(() => originalText.length > 0 || changedText.length > 0, [originalText, changedText]);

  const handleOriginalFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    onFileUpload(event, (text, filename) => {
      setOriginalText(text);
      setOriginalFilename(filename);
    });
  }, [onFileUpload]);

  const handleChangedFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    onFileUpload(event, (text, filename) => {
      setChangedText(text);
      setChangedFilename(filename);
    });
  }, [onFileUpload]);

  const onFindDifferences = useCallback(() => {
    setIsDiffing(true);
    try {
      const rows = computeDiff(originalText, changedText);
      setDiffRows(rows);
    } finally {
      setIsDiffing(false);
    }
  }, [originalText, changedText]);

  return (
    <div className="min-h-screen p-6 sm:p-10 bg-white text-neutral-900">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <h1 className="text-2xl font-semibold tracking-tight">Text Diff Checker</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TextInput
            label="Original"
            value={originalText}
            onChange={setOriginalText}
            onFileUpload={handleOriginalFileUpload}
            placeholder="Paste or import original text"
            filename={originalFilename}
            id="file-left"
          />

          <TextInput
            label="Changed"
            value={changedText}
            onChange={setChangedText}
            onFileUpload={handleChangedFileUpload}
            placeholder="Paste or import changed text"
            filename={changedFilename}
            id="file-right"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            className="rounded bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
            onClick={onFindDifferences}
            disabled={!canDiff || isDiffing}
          >
            {isDiffing ? "Computing…" : "Find Differences"}
          </button>
        </div>

        {diffRows.length > 0 && (
          <div className="flex gap-6">
            <SideMenu
              isExporting={isExporting}
              setIsExporting={setIsExporting}
              diffContainerRef={diffContainerRef}
            />
            
            <div className="flex-1">
              <DiffView ref={diffContainerRef} diffRows={diffRows} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
