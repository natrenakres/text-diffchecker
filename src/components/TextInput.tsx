import { TEXT_ACCEPT_ATTRIBUTE } from "@/lib/fileTypes";

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  filename?: string;
  id: string;
}

export function TextInput({ 
  label, 
  value, 
  onChange, 
  onFileUpload, 
  placeholder, 
  filename, 
  id 
}: TextInputProps) {
  const buttonLabel = filename ?? `Import ${label.toLowerCase()} text file`;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <label className="inline-flex items-center gap-2 text-xs">
          <span className="sr-only">Choose file</span>
          <input 
            type="file" 
            accept={TEXT_ACCEPT_ATTRIBUTE} 
            onChange={onFileUpload} 
            className="hidden" 
            id={id} 
          />
          <label 
            htmlFor={id} 
            className="cursor-pointer rounded border px-3 py-1.5 text-xs hover:bg-neutral-50"
          >
            {buttonLabel}
          </label>
        </label>
      </div>
      <textarea
        className="w-full h-64 resize-y rounded border p-3 font-mono text-sm outline-none focus:ring-2 focus:ring-neutral-300"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </section>
  );
}
