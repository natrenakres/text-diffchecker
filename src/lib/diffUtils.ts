import { diffLines, diffWords } from "diff";

export type Segment = { kind: "equal" | "insert" | "delete"; text: string };

export type DiffRow = { 
  originalLine?: number; 
  changedLine?: number; 
  originalSegments: Segment[]; 
  changedSegments: Segment[]; 
  type: "context" | "add" | "del" | "modify";
};

export function computeDiff(originalText: string, changedText: string): DiffRow[] {
  const parts = diffLines(originalText, changedText);
  const rows: DiffRow[] = [];
  let originalLineNum = 1;
  let changedLineNum = 1;

  // Helper to push plain lines of a block with a single segment kind
  const pushSimpleBlock = (block: string, type: DiffRow["type"], kind: Segment["kind"]) => {
    const lines = block.split("\n");
    if (lines.length && lines[lines.length - 1] === "") lines.pop();
    for (const line of lines) {
      if (type === "context") {
        rows.push({ 
          type, 
          originalLine: originalLineNum++, 
          changedLine: changedLineNum++, 
          originalSegments: [{ kind, text: line }], 
          changedSegments: [{ kind, text: line }] 
        });
      } else if (type === "del") {
        rows.push({ 
          type, 
          originalLine: originalLineNum++, 
          originalSegments: [{ kind, text: line }], 
          changedSegments: [] 
        });
      } else if (type === "add") {
        rows.push({ 
          type, 
          changedLine: changedLineNum++, 
          originalSegments: [], 
          changedSegments: [{ kind, text: line }] 
        });
      }
    }
  };

  // Build rows; when we see a remove+add pair, compute word-level highlights
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const next = parts[i + 1];

    if (!part.added && !part.removed) {
      pushSimpleBlock(part.value, "context", "equal");
      continue;
    }

    if (part.removed && next && next.added) {
      // Inline diff between removed and added blocks
      const wordParts = diffWords(part.value, next.value);

      // Accumulate into two parallel strings with segment boundaries
      const delLines: DiffRow[] = [];
      const addLines: DiffRow[] = [];

      let currentDelSegments: Segment[] = [];
      let currentAddSegments: Segment[] = [];

      const flushLine = () => {
        delLines.push({ 
          type: "del", 
          originalLine: originalLineNum++, 
          originalSegments: currentDelSegments.length ? currentDelSegments : [{ kind: "delete", text: "" }], 
          changedSegments: [] 
        });
        addLines.push({ 
          type: "add", 
          changedLine: changedLineNum++, 
          originalSegments: [], 
          changedSegments: currentAddSegments.length ? currentAddSegments : [{ kind: "insert", text: "" }] 
        });
        currentDelSegments = [];
        currentAddSegments = [];
      };

      for (const wp of wordParts) {
        const text = wp.value;
        const lines = text.split("\n");
        for (let li = 0; li < lines.length; li++) {
          const chunk = lines[li];
          const isLast = li === lines.length - 1;

          if (wp.removed) {
            if (chunk.length) currentDelSegments.push({ kind: "delete", text: chunk });
            if (!isLast) flushLine();
          } else if (wp.added) {
            if (chunk.length) currentAddSegments.push({ kind: "insert", text: chunk });
            if (!isLast) flushLine();
          } else {
            if (chunk.length) {
              currentDelSegments.push({ kind: "equal", text: chunk });
              currentAddSegments.push({ kind: "equal", text: chunk });
            }
            if (!isLast) flushLine();
          }
        }
      }

      // Flush any remainder segments into final line
      if (currentDelSegments.length || currentAddSegments.length) {
        flushLine();
      }

      // Append del lines then add lines to unified view
      for (const r of delLines) rows.push(r);
      for (const r of addLines) rows.push(r);

      i++; // Skip the next part as it's consumed
      continue;
    }

    // Single added/removed block
    if (part.removed) {
      pushSimpleBlock(part.value, "del", "delete");
    } else if (part.added) {
      pushSimpleBlock(part.value, "add", "insert");
    }
  }

  return rows;
}
