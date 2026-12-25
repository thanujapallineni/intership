import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FolderOpen,
  Package,
} from 'lucide-react';
import {
  ANDROID_SOURCE_FILES,
  type AndroidSourceFile,
} from '../data/androidSource';

interface SourceCodeViewProps {
  onToast: (message: string) => void;
}

export function SourceCodeView({ onToast }: SourceCodeViewProps) {
  const [selectedPath, setSelectedPath] = useState(
    ANDROID_SOURCE_FILES.find((f) => f.fileName === 'DatabaseHelper.java')?.path ||
      ANDROID_SOURCE_FILES[0].path
  );
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const groupedFolders = useMemo(() => {
    const map = new Map<string, AndroidSourceFile[]>();
    for (const file of ANDROID_SOURCE_FILES) {
      const existing = map.get(file.folder) || [];
      existing.push(file);
      map.set(file.folder, existing);
    }
    return Array.from(map.entries());
  }, []);

  const activeFile =
    ANDROID_SOURCE_FILES.find((f) => f.path === selectedPath) ||
    ANDROID_SOURCE_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      onToast(`Copied ${activeFile.fileName}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('Copy blocked by browser permissions');
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(`Downloaded ${activeFile.fileName}`);
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const file of ANDROID_SOURCE_FILES) {
        zip.file(`FitTrack-Android/${file.path}`, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'FitTrack-Android-Java-SQLite.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onToast('Downloaded FitTrack-Android-Java-SQLite.zip');
    } finally {
      setZipping(false);
    }
  };

  const lines = activeFile.content.split('\n');

  return (
    <div className="space-y-6 animate-panel">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Android Source Code
          </h2>
          <p className="mt-0.5 text-sm text-[#5d6661] dark:text-[#96a09a]">
            Complete FitTrack Android Studio project in Java, XML, and SQLite ({ANDROID_SOURCE_FILES.length} files).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={zipping}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#e84e24] px-5 text-sm font-medium text-white transition-colors hover:bg-[#cf421b] disabled:opacity-60 whitespace-nowrap self-start sm:self-auto"
        >
          <Package size={16} />
          {zipping ? 'Bundling ZIP...' : 'Download Full Project ZIP'}
        </button>
      </div>

      {/* Spec Row */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Platform & IDE', value: 'Android Studio' },
          { label: 'Language & UI', value: 'Java · XML' },
          { label: 'Local Database', value: 'SQLite (fittrack.db)' },
          { label: 'Hardware Rec.', value: '8 GB RAM · Emulator' },
        ].map((spec) => (
          <div
            key={spec.label}
            className="rounded-xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] px-4 py-3"
          >
            <p className="text-[11px] font-medium text-[#5d6661] dark:text-[#96a09a]">
              {spec.label}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#121614] dark:text-[#f1f4f2]">
              {spec.value}
            </p>
          </div>
        ))}
      </section>

      {/* IDE Code Explorer */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
        {/* File Tree */}
        <aside className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-3 lg:col-span-4 max-h-[620px] overflow-y-auto fit-scroll">
          <div className="space-y-4">
            {groupedFolders.map(([folderName, files]) => (
              <div key={folderName}>
                <p className="flex items-center gap-1.5 px-2.5 pb-1.5 text-[11px] font-semibold text-[#5d6661] dark:text-[#96a09a]">
                  <FolderOpen size={13} aria-hidden="true" />
                  {folderName}
                </p>
                <div className="space-y-0.5">
                  {files.map((file) => {
                    const isActive = file.path === activeFile.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[#121614] text-white dark:bg-[#f1f4f2] dark:text-[#121614] font-medium'
                            : 'text-[#121614] dark:text-[#d5dbd7] hover:bg-[#f2f4f0] dark:hover:bg-[#202623]'
                        }`}
                      >
                        <FileCode2 size={14} className="shrink-0 opacity-80" aria-hidden="true" />
                        <span className="truncate font-mono">{file.fileName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Code Viewer */}
        <div className="rounded-2xl border border-[#242a27] bg-[#111513] text-[#e6ebe8] overflow-hidden lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242a27] bg-[#161b18] px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Code2 size={15} className="text-[#e84e24] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-white truncate">
                  {activeFile.path}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#96a09a] truncate">
                {activeFile.summary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#2f3833] bg-[#1f2622] px-3 text-xs font-medium text-[#e6ebe8] hover:bg-[#2a332e] transition-colors whitespace-nowrap"
              >
                {copied ? <Check size={13} className="text-[#34d399]" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#2f3833] bg-[#1f2622] px-3 text-xs font-medium text-[#e6ebe8] hover:bg-[#2a332e] transition-colors whitespace-nowrap"
              >
                <Download size={13} />
                File
              </button>
            </div>
          </div>

          <div className="max-h-[540px] overflow-auto fit-scroll p-4">
            <pre className="font-mono text-[12px] leading-[1.65] text-[#dce2de] tabular-nums">
              {lines.map((line, idx) => (
                <div key={idx} className="flex hover:bg-white/[0.03] px-1 -mx-1 rounded">
                  <span
                    className="w-9 shrink-0 select-none pr-3 text-right text-[#55615a]"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <code className="whitespace-pre">{line || ' '}</code>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
