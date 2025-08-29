import { useCallback } from "react";

export function useFileUpload() {
  const handleLoadTextFile = useCallback(async (file: File): Promise<string> => {
    const text = await file.text();
    return text;
  }, []);

  const onFileUpload = useCallback(async (
    event: React.ChangeEvent<HTMLInputElement>,
    onTextLoad: (text: string, filename: string) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await handleLoadTextFile(file);
      onTextLoad(text, file.name);
    } catch (error) {
      console.error('Failed to load file:', error);
      alert('Failed to load file. Please try again.');
    } finally {
      event.target.value = "";
    }
  }, [handleLoadTextFile]);

  return { onFileUpload };
}
