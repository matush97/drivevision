import { useState, type ChangeEvent, type DragEvent } from "react";

interface ImageDropzoneProps {
  preview: string | null;
  onFileSelect: (file: File) => void;
}

// Click or drag & drop an image. The native <input type="file"> is hidden, so the
// browser-language texts ("Vybrať súbor") are gone; the <label> opens the file dialog.
export default function ImageDropzone({
  preview,
  onFileSelect,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [rejectMessage, setRejectMessage] = useState<string | null>(null);

  function selectFile(file: File | undefined) {
    if (!file) return;
    // `accept="image/*"` only filters the file dialog, not drag & drop -> check here too.
    // The backend still validates the type (415); this is only faster feedback.
    if (!file.type.startsWith("image/")) {
      setRejectMessage(`"${file.name}" is not an image.`);
      return;
    }
    setRejectMessage(null);
    onFileSelect(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    selectFile(e.target.files?.[0]);
    // Reset, so that choosing the same file again still fires onChange.
    e.target.value = "";
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault(); // required, otherwise the browser does not allow dropping
    setIsDragging(true);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault(); // otherwise the browser opens the image in the tab
    setIsDragging(false);
    selectFile(e.dataTransfer.files[0]);
  }

  return (
    <label
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`group relative mb-4 grid h-[28rem] cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed transition sm:h-[32rem] ${
        isDragging
          ? "border-indigo-400 bg-indigo-500/10"
          : "border-slate-700 bg-slate-950 hover:border-slate-500"
      }`}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
      />

      {preview ? (
        <>
          <img
            src={preview}
            alt="Preview"
            className="absolute inset-0 size-full object-contain"
          />
          {/* Hint on hover: the image can be replaced */}
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-center text-sm text-slate-200 opacity-0 transition group-hover:opacity-100">
            Click or drop another image to replace
          </span>
        </>
      ) : (
        <div className="px-6 text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-slate-800 text-2xl">
            📷
          </div>
          <p className="font-medium text-slate-200">
            {isDragging ? "Drop the image here" : "Drag & drop an image"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            or <span className="text-indigo-400 underline">browse files</span> ·
            JPEG, PNG, WebP, BMP · max 10 MB
          </p>
        </div>
      )}

      {rejectMessage && (
        <span className="absolute inset-x-4 top-4 rounded-lg border border-red-500/30 bg-red-950/90 px-3 py-2 text-center text-sm text-red-300">
          {rejectMessage}
        </span>
      )}
    </label>
  );
}
