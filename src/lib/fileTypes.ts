export const TEXT_FILE_EXTENSIONS = [
  ".txt",
  ".md",
  ".json",
  ".csv",
  ".xml",
  ".html",
  ".ado", // Stata ado files treated as plain text
] as const;

export const TEXT_ACCEPT_ATTRIBUTE = TEXT_FILE_EXTENSIONS.join(",");

export function isSupportedTextFilename(filename: string): boolean {
  const lower = filename.toLowerCase();
  return TEXT_FILE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}


