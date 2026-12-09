import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Moon,
  Printer,
  Share2,
  Sun,
} from "lucide-react";
import { PROFILE } from "../data/resumeData";

const CLEAR_HIGHLIGHTS = [
  { metric: "20+ Apps", label: "Live Full-Stack & AI Deployments" },
  { metric: "Argo CD", label: "Open Source Contributor" },
  { metric: "8th Place", label: "International Hackathon · Christ Univ." },
  { metric: "MSME 6.0", label: "Shortlisted for Pitch Round" },
];

const STACK_GROUPS = [
  { label: "CORE", items: ["Python", "TypeScript", "React", "FastAPI"] },
  { label: "AI/ML", items: ["YOLOv8"] },
  { label: "INFRA", items: ["Docker", "Kubernetes", "Terraform", "Argo CD"] },
];

interface SidebarPanelProps {
  typedName: string;
  typedRole: string;
  isDownloading: boolean;
  downloaded: boolean;
  copiedEmail: boolean;
  copiedLink: boolean;
  chromeTheme: "dark" | "light";
  onToggleTheme: () => void;
  onDownload: () => void;
  onPrint: () => void;
  onCopyEmail: () => void;
  onShareLink: () => void;
  onTrackLink: (name: string) => void;
}

export function SidebarPanel({
  typedName,
  typedRole,
  isDownloading,
  downloaded,
  copiedEmail,
  copiedLink,
  chromeTheme,
  onToggleTheme,
  onDownload,
  onPrint,
  onCopyEmail,
  onShareLink,
  onTrackLink,
}: SidebarPanelProps) {
  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://resume-website-theta-seven.vercel.app";

  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="space-y-4">
        {/* A. Identity Block */}
        <div
          className="relative p-4 border"
          style={{
            backgroundColor: "var(--surface-alt)",
            borderColor: "var(--border-strong)",
          }}
        >
          <span
            className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
            style={{ borderColor: "var(--accent)" }}
          />
          <span
            className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
            style={{ borderColor: "var(--accent)" }}
          />
          <span
            className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2"
            style={{ borderColor: "var(--accent)" }}
          />
          <span
            className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2"
            style={{ borderColor: "var(--accent)" }}
          />

          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 border font-mono-tech text-[10px] font-bold tracking-widest"
              style={{
                borderColor: "var(--accent)",
                color: "var(--accent)",
                backgroundColor:
                  chromeTheme === "dark" ? "rgba(200, 255, 41, 0.1)" : "rgba(22, 163, 74, 0.1)",
              }}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: "var(--accent)" }}
                />
                <span
                  className="relative inline-flex rounded-full h-1.5 w-1.5"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              </span>
              OPEN TO WORK
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${chromeTheme === "dark" ? "light" : "dark"} chrome`}
              title={`Switch to ${chromeTheme === "dark" ? "light" : "dark"} chrome`}
              className="p-1.5 border cursor-pointer transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface)",
                color: "var(--text)",
              }}
            >
              {chromeTheme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>

          <h1
            className="text-xl font-bold tracking-tight min-h-[28px]"
            style={{ color: "var(--text)" }}
          >
            {typedName}
          </h1>
          <p
            className="font-mono-tech text-[11px] font-bold tracking-wide mt-1 min-h-[16px]"
            style={{ color: "var(--accent)" }}
          >
            {typedRole}
          </p>
        </div>

        {/* B. Primary Resume Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="btn-download-primary w-full flex items-center justify-between px-3.5 py-2.5 font-mono-tech text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            <span className="inline-flex items-center gap-2">
              {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {isDownloading
                ? "GENERATING PDF..."
                : downloaded
                  ? "DOWNLOADED ✓"
                  : "DOWNLOAD RESUME"}
            </span>
            <kbd
              className="px-1.5 py-0.5 text-[9px] border"
              style={{
                borderColor: "rgba(0,0,0,0.25)",
                backgroundColor: "rgba(0,0,0,0.12)",
              }}
            >
              D
            </kbd>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onPrint}
              className="flex items-center justify-between px-2.5 py-2 border font-mono-tech text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5" />
                PRINT
              </span>
              <kbd className="text-[9px]" style={{ color: "var(--muted)" }}>
                P
              </kbd>
            </button>

            <div
              className="flex border"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-alt)",
              }}
            >
              <button
                type="button"
                onClick={onCopyEmail}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider cursor-pointer"
                style={{ color: copiedEmail ? "var(--accent)" : "var(--text)" }}
                title="Copy email address"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedEmail ? "COPIED" : "EMAIL"}
              </button>
              <a
                href={`mailto:${PROFILE.email}`}
                onClick={() => onTrackLink("email_mailto")}
                aria-label="Open email client"
                title="Open default email app"
                className="px-2 border-l flex items-center justify-center"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--muted)",
                }}
              >
                <Mail className="w-3 h-3" />
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={onShareLink}
            className="w-full flex items-center justify-center gap-2 py-2 border font-mono-tech text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--surface-alt)",
              color: copiedLink ? "var(--accent)" : "var(--text)",
            }}
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? "RESUME LINK COPIED ✓" : "COPY / SHARE RESUME LINK"}
          </button>

          <div
            className="hidden lg:flex items-center justify-between px-1 pt-0.5 font-mono-tech text-[9.5px]"
            style={{ color: "var(--muted)" }}
          >
            <span>SHORTCUTS:</span>
            <span>D PDF · P PRINT · Z FIT · +/- ZOOM</span>
          </div>
        </div>

        {/* C. Clear Highlights */}
        <div className="border-t pt-3" style={{ borderColor: "var(--border)" }}>
          <div
            className="font-mono-tech text-[10px] tracking-[0.2em] mb-2"
            style={{ color: "var(--muted)" }}
          >
            HIGHLIGHTS //
          </div>
          <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
            {CLEAR_HIGHLIGHTS.map((item) => (
              <div key={item.metric} className="py-1.5">
                <div
                  className="font-mono-tech text-[11px] font-bold"
                  style={{ color: "var(--accent)" }}
                >
                  {item.metric}
                </div>
                <div className="text-[11px] leading-snug" style={{ color: "var(--text)" }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* D. Technical Stack */}
        <div>
          <div
            className="font-mono-tech text-[10px] tracking-[0.2em] mb-2"
            style={{ color: "var(--muted)" }}
          >
            TECH STACK //
          </div>
          <div className="space-y-1.5">
            {STACK_GROUPS.map((group) => (
              <div key={group.label} className="flex items-start gap-2">
                <span
                  className="font-mono-tech text-[9.5px] font-bold w-10 pt-1 shrink-0"
                  style={{ color: "var(--muted)" }}
                >
                  {group.label}
                </span>
                <div className="flex flex-wrap gap-1">
                  {group.items.map((tech) => (
                    <span
                      key={tech}
                      className="px-1.5 py-0.5 border font-mono-tech text-[10px]"
                      style={{
                        borderColor: "var(--border-strong)",
                        backgroundColor: "var(--surface-alt)",
                        color: "var(--text)",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* E. External Links + Small QR Code */}
        <div className="border-t pt-3 space-y-2.5" style={{ borderColor: "var(--border)" }}>
          <div className="grid grid-cols-3 gap-1.5">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackLink("github")}
              className="flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10.5px] font-bold transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <Github className="w-3 h-3" />
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackLink("linkedin")}
              className="flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10.5px] font-bold transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <Linkedin className="w-3 h-3" />
              LinkedIn
            </a>
            <a
              href={PROFILE.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackLink("portfolio")}
              className="flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10.5px] font-bold transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <ExternalLink className="w-3 h-3" />
              Portfolio
            </a>
          </div>

          {/* Small QR Code */}
          <div
            className="flex items-center gap-3 p-2 border"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
            }}
          >
            <div className="p-1 bg-white shrink-0">
              <QRCodeSVG value={siteUrl} size={48} level="M" includeMargin={false} />
            </div>
            <div className="min-w-0 font-mono-tech">
              <div className="text-[10px] font-bold" style={{ color: "var(--text)" }}>
                SCAN FOR MOBILE
              </div>
              <div className="text-[9.5px] truncate" style={{ color: "var(--muted)" }}>
                Opens live A4 resume
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* F. Sidebar Footer */}
      <footer
        className="border-t pt-3 grid grid-cols-2 gap-x-3 gap-y-1 font-mono-tech text-[9.5px]"
        style={{ borderColor: "var(--border)", color: "var(--muted)" }}
      >
        <div className="flex justify-between">
          <span>DOC:</span>
          <span style={{ color: "var(--text)" }}>RESUME.PDF</span>
        </div>
        <div className="flex justify-between">
          <span>FORMAT:</span>
          <span style={{ color: "var(--text)" }}>A4 · ATS</span>
        </div>
        <div className="col-span-2 flex justify-between pt-0.5">
          <span>UPDATED:</span>
          <span style={{ color: "var(--accent)" }}>Last updated: Dec 2026</span>
        </div>
      </footer>
    </div>
  );
}
