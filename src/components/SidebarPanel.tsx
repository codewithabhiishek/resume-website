import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Github,
  HelpCircle,
  Linkedin,
  Mail,
  Moon,
  Printer,
  QrCode,
  Share2,
  Sun,
  X,
} from "lucide-react";
import { PROFILE } from "../data/resumeData";

const EDITORIAL_HIGHLIGHTS = [
  { label: "Live applications shipped", value: "20+" },
  { label: "Open source contributor", value: "Argo CD" },
  { label: "International hackathon", value: "8th Place" },
  { label: "MSME Idea Hackathon 6.0", value: "Shortlisted" },
];

const STACK_GROUPS = [
  { label: "Core", items: ["Python", "TypeScript", "React", "FastAPI"] },
  { label: "AI/ML", items: ["YOLOv8"] },
  { label: "Infra", items: ["Docker", "Kubernetes", "Terraform", "Argo CD"] },
];

interface SidebarPanelProps {
  isDownloading: boolean;
  downloaded: boolean;
  copiedEmail: boolean;
  copiedLink: boolean;
  chromeTheme: "light" | "dark";
  onToggleTheme: () => void;
  onDownload: () => void;
  onPrint: () => void;
  onCopyEmail: () => void;
  onShareLink: () => void;
  onTrackLink: (name: string) => void;
}

export function SidebarPanel({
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
  const prefersReducedMotion = useReducedMotion();
  const [qrOpen, setQrOpen] = useState(false);
  const [stackOpen, setStackOpen] = useState(false);

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://resume-website-theta-seven.vercel.app";

  const fadeItem = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.22, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div className="flex flex-col justify-between h-full gap-5 text-[14px]">
      <div className="space-y-5">
        {/* Identity Header */}
        <motion.div {...fadeItem(0)} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: "var(--status-bg)",
                color: "var(--status-dot)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "var(--status-dot)" }}
              />
              Open to work
            </span>

            <div className="flex items-center gap-1.5">
              {/* Shortcuts tooltip */}
              <div className="relative group hidden lg:block">
                <button
                  type="button"
                  aria-label="Keyboard shortcuts"
                  className="btn-quiet p-1.5 rounded-[8px] border cursor-pointer"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface-alt)",
                    color: "var(--muted)",
                  }}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                <div
                  className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-9 z-30 w-44 p-3 rounded-[10px] border shadow-lg text-xs space-y-1.5"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    color: "var(--text)",
                  }}
                >
                  <div className="font-medium pb-1 border-b" style={{ borderColor: "var(--border)" }}>
                    Keyboard shortcuts
                  </div>
                  <div className="flex justify-between">
                    <span className="font-mono-meta text-[11px]" style={{ color: "var(--muted)" }}>D</span>
                    <span>Download PDF</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-mono-meta text-[11px]" style={{ color: "var(--muted)" }}>P</span>
                    <span>Print A4</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-mono-meta text-[11px]" style={{ color: "var(--muted)" }}>Z</span>
                    <span>Fit page / width</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-mono-meta text-[11px]" style={{ color: "var(--muted)" }}>+ / -</span>
                    <span>Zoom in / out</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${chromeTheme === "light" ? "soft dark" : "warm light"} theme`}
                title={`Switch to ${chromeTheme === "light" ? "soft dark" : "warm light"} theme`}
                className="btn-quiet p-1.5 rounded-[8px] border cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-alt)",
                  color: "var(--muted)",
                }}
              >
                {chromeTheme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <h1
              className="font-serif-display text-[28px] font-semibold leading-tight tracking-normal"
              style={{ color: "var(--text)" }}
            >
              {PROFILE.legalName}
            </h1>
            <p className="text-[14px] mt-1" style={{ color: "var(--muted)" }}>
              Full-Stack · AI/ML · DevOps
            </p>
          </div>
        </motion.div>

        {/* Primary Download CTA + Quiet Secondary Row */}
        <motion.div {...fadeItem(0.04)} className="space-y-2.5">
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="btn-download-editorial w-full flex items-center justify-center gap-2 px-4 py-3 rounded-[10px] text-[14px] font-medium cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>
              {isDownloading
                ? "Generating PDF..."
                : downloaded
                  ? "Downloaded ✓"
                  : "Download Resume (PDF)"}
            </span>
          </button>

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={onPrint}
              className="btn-quiet flex flex-col items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <Printer className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onCopyEmail}
              className="btn-quiet flex flex-col items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: copiedEmail ? "var(--accent)" : "var(--text)",
              }}
            >
              {copiedEmail ? (
                <Check className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
              ) : (
                <Copy className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
              )}
              <span>{copiedEmail ? "Copied" : "Email"}</span>
            </button>

            <button
              type="button"
              onClick={onShareLink}
              className="btn-quiet flex flex-col items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: copiedLink ? "var(--accent)" : "var(--text)",
              }}
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
              ) : (
                <Share2 className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
              )}
              <span>{copiedLink ? "Copied" : "Link"}</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="btn-quiet flex flex-col items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <QrCode className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
              <span>QR</span>
            </button>
          </div>
        </motion.div>

        {/* Highlights: Clean two-column list with thin dividers */}
        <motion.div {...fadeItem(0.08)} className="pt-3 border-t" style={{ borderColor: "var(--border)" }}>
          <h2 className="text-xs font-medium mb-2.5" style={{ color: "var(--muted)" }}>
            Highlights
          </h2>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {EDITORIAL_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="py-2 flex items-baseline justify-between gap-3"
                style={{ borderColor: "var(--border)" }}
              >
                <span className="text-[13px]" style={{ color: "var(--text)" }}>
                  {item.label}
                </span>
                <span className="text-[13px] font-semibold shrink-0" style={{ color: "var(--accent)" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Collapsible Tech Stack */}
        <motion.div {...fadeItem(0.12)} className="pt-3 border-t" style={{ borderColor: "var(--border)" }}>
          <button
            type="button"
            onClick={() => setStackOpen((o) => !o)}
            className="w-full flex items-center justify-between text-xs font-medium cursor-pointer py-0.5"
            style={{ color: "var(--muted)" }}
          >
            <span>Tech stack</span>
            {stackOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {stackOpen && (
            <div className="mt-2.5 space-y-2">
              {STACK_GROUPS.map((group) => (
                <div key={group.label} className="flex items-start gap-2">
                  <span className="text-[11px] w-11 pt-0.5 shrink-0" style={{ color: "var(--muted)" }}>
                    {group.label}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {group.items.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-[6px] border text-[11px]"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--surface-alt)",
                          color: "var(--muted)",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* External Links */}
        <motion.div
          {...fadeItem(0.16)}
          className="pt-3 border-t grid grid-cols-4 gap-1.5"
          style={{ borderColor: "var(--border)" }}
        >
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackLink("github")}
            className="btn-quiet flex items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Github className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
            <span>GitHub</span>
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackLink("linkedin")}
            className="btn-quiet flex items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Linkedin className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
            <span>LinkedIn</span>
          </a>
          <a
            href={PROFILE.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackLink("portfolio")}
            className="btn-quiet flex items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <ExternalLink className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
            <span>Site</span>
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            onClick={() => onTrackLink("email_mailto")}
            aria-label="Send email"
            className="btn-quiet flex items-center justify-center gap-1 py-2 rounded-[8px] border text-xs font-medium"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Mail className="w-3.5 h-3.5" style={{ color: "var(--muted)" }} />
            <span>Mail</span>
          </a>
        </motion.div>
      </div>

      {/* Footer */}
      <footer
        className="border-t pt-3 flex items-center justify-between gap-2 text-xs"
        style={{ borderColor: "var(--border)", color: "var(--muted)" }}
      >
        <a
          href={PROFILE.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackLink("footer_portfolio")}
          className="hover:underline"
          style={{ color: "var(--text)" }}
        >
          Built by Abhishek Jain
        </a>
        <span className="font-mono-meta text-[11px]">A4 · Updated Dec 2026</span>
      </footer>

      {/* QR Code Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setQrOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Resume QR Code"
        >
          <div
            className="relative w-full max-w-xs rounded-[12px] border p-5 text-center space-y-3 shadow-2xl"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              aria-label="Close QR"
              className="btn-quiet absolute top-3 right-3 p-1.5 rounded-[8px] border cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--muted)" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="font-serif-display text-base font-semibold">Scan to open resume</div>
            <div className="inline-block p-3 bg-white rounded-[8px] border" style={{ borderColor: "var(--border)" }}>
              <QRCodeSVG value={siteUrl} size={180} level="M" includeMargin={false} />
            </div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Opens Abhishek Jain&apos;s A4 Resume
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
