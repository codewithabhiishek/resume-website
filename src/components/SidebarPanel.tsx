import { useEffect, useState } from "react";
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

const CLEAR_HIGHLIGHTS = [
  { metric: "20+", suffix: " Apps", label: "Live Full-Stack & AI Deployments", isCount: true },
  { metric: "Argo CD", suffix: "", label: "Open Source Contributor", isCount: false },
  { metric: "8th Place", suffix: "", label: "International Hackathon · Christ Univ.", isCount: false },
  { metric: "MSME 6.0", suffix: "", label: "Shortlisted for Pitch Round", isCount: false },
];

const STACK_GROUPS = [
  { label: "CORE", items: ["Python", "TypeScript", "React", "FastAPI"] },
  { label: "AI", items: ["YOLOv8"] },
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
  const prefersReducedMotion = useReducedMotion();
  const [qrOpen, setQrOpen] = useState(false);
  const [stackOpen, setStackOpen] = useState(false);
  const [count20, setCount20] = useState(prefersReducedMotion ? 20 : 0);

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://resume-website-theta-seven.vercel.app";

  // Subtle < 280ms count-up for the "20+" highlight
  useEffect(() => {
    if (prefersReducedMotion) {
      setCount20(20);
      return;
    }
    let val = 0;
    const timer = window.setInterval(() => {
      val += 2;
      if (val >= 20) {
        setCount20(20);
        window.clearInterval(timer);
      } else {
        setCount20(val);
      }
    }, 24);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const fadeItem = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.24, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="space-y-4">
        {/* 1. Calm Identity Block */}
        <motion.div {...fadeItem(0)} className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-[0.18em]"
              style={{ color: "var(--accent)" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: "var(--accent)" }}
              />
              OPEN TO WORK
            </span>

            <div className="flex items-center gap-1.5">
              {/* Shortcuts tooltip */}
              <div className="relative group hidden lg:block">
                <button
                  type="button"
                  aria-label="Keyboard shortcuts"
                  className="btn-refined p-1.5 border cursor-pointer"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface-alt)",
                    color: "var(--muted)",
                  }}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                <div
                  className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-8 z-30 w-44 p-2.5 border shadow-xl font-mono-tech text-[10px] space-y-1"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                >
                  <div className="font-bold pb-1 border-b" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                    SHORTCUTS
                  </div>
                  <div className="flex justify-between"><span>D</span><span style={{ color: "var(--muted)" }}>Download PDF</span></div>
                  <div className="flex justify-between"><span>P</span><span style={{ color: "var(--muted)" }}>Print A4</span></div>
                  <div className="flex justify-between"><span>Z</span><span style={{ color: "var(--muted)" }}>Fit Page / Width</span></div>
                  <div className="flex justify-between"><span>+ / -</span><span style={{ color: "var(--muted)" }}>Zoom In / Out</span></div>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${chromeTheme === "dark" ? "light" : "dark"} chrome`}
                className="btn-refined p-1.5 border cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-alt)",
                  color: "var(--text)",
                }}
              >
                {chromeTheme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight min-h-[32px]" style={{ color: "var(--text)" }}>
              {typedName}
            </h1>
            <p className="font-mono-tech text-[11px] font-bold tracking-[0.12em] mt-0.5 min-h-[16px]" style={{ color: "var(--muted)" }}>
              {typedRole}
            </p>
          </div>
        </motion.div>

        {/* 2. Dominant Download CTA + Compact Secondary Row */}
        <motion.div {...fadeItem(0.05)} className="space-y-2">
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="btn-download-primary w-full flex items-center justify-center gap-2 px-4 py-3 font-mono-tech text-xs font-extrabold uppercase tracking-[0.14em] cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>
              {isDownloading ? "GENERATING PDF..." : downloaded ? "DOWNLOADED ✓" : "DOWNLOAD RESUME"}
            </span>
          </button>

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={onPrint}
              className="btn-refined flex flex-col items-center justify-center gap-1 py-2 border font-mono-tech text-[9.5px] font-bold tracking-wider cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              PRINT
            </button>

            <button
              type="button"
              onClick={onCopyEmail}
              className="btn-refined flex flex-col items-center justify-center gap-1 py-2 border font-mono-tech text-[9.5px] font-bold tracking-wider cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: copiedEmail ? "var(--accent)" : "var(--text)",
              }}
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedEmail ? "COPIED" : "EMAIL"}
            </button>

            <button
              type="button"
              onClick={onShareLink}
              className="btn-refined flex flex-col items-center justify-center gap-1 py-2 border font-mono-tech text-[9.5px] font-bold tracking-wider cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: copiedLink ? "var(--accent)" : "var(--text)",
              }}
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedLink ? "SHARED" : "LINK"}
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="btn-refined flex flex-col items-center justify-center gap-1 py-2 border font-mono-tech text-[9.5px] font-bold tracking-wider cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--text)",
              }}
            >
              <QrCode className="w-3.5 h-3.5" />
              QR
            </button>
          </div>
        </motion.div>

        {/* 3. Highlights (Stands Out Cleanly) */}
        <motion.div {...fadeItem(0.1)} className="pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <div className="font-mono-tech text-[10px] tracking-[0.2em] mb-2" style={{ color: "var(--muted)" }}>
            HIGHLIGHTS //
          </div>
          <div className="space-y-2">
            {CLEAR_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] leading-snug" style={{ color: "var(--text)" }}>
                  {item.label}
                </span>
                <span
                  className="font-mono-tech text-[11px] font-bold shrink-0"
                  style={{ color: "var(--accent)" }}
                >
                  {item.isCount ? `${count20}+` : item.metric}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 4. Collapsible / Lighter Tech Stack */}
        <motion.div {...fadeItem(0.14)} className="pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <button
            type="button"
            onClick={() => setStackOpen((o) => !o)}
            className="w-full flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] cursor-pointer py-1"
            style={{ color: "var(--muted)" }}
          >
            <span>TECH STACK //</span>
            {stackOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {stackOpen && (
            <div className="mt-2 space-y-1.5">
              {STACK_GROUPS.map((group) => (
                <div key={group.label} className="flex items-center gap-2">
                  <span className="font-mono-tech text-[9px] w-9 shrink-0" style={{ color: "var(--muted)" }}>
                    {group.label}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {group.items.map((tech) => (
                      <span
                        key={tech}
                        className="px-1.5 py-0.5 font-mono-tech text-[9.5px]"
                        style={{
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

        {/* 5. External Links + Mailto */}
        <motion.div {...fadeItem(0.18)} className="pt-2 border-t grid grid-cols-4 gap-1.5" style={{ borderColor: "var(--border)" }}>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackLink("github")}
            className="btn-refined flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10px] font-bold"
            style={{
              borderColor: "var(--border)",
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
            className="btn-refined flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10px] font-bold"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Linkedin className="w-3 h-3" />
            In
          </a>
          <a
            href={PROFILE.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackLink("portfolio")}
            className="btn-refined flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10px] font-bold"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <ExternalLink className="w-3 h-3" />
            Site
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            onClick={() => onTrackLink("email_mailto")}
            aria-label="Send email"
            className="btn-refined flex items-center justify-center gap-1 py-2 border font-mono-tech text-[10px] font-bold"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Mail className="w-3 h-3" />
            Mail
          </a>
        </motion.div>
      </div>

      {/* 6. Minimal Footer */}
      <footer
        className="border-t pt-3 flex items-center justify-between font-mono-tech text-[10px]"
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
        <span>Dec 2026</span>
      </footer>

      {/* QR Code Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setQrOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Resume QR Code"
        >
          <div
            className="relative w-full max-w-xs border p-5 text-center space-y-3"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
              color: "var(--text)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              aria-label="Close QR"
              className="btn-refined absolute top-3 right-3 p-1 border cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--muted)" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="font-mono-tech text-[10px] tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              SCAN TO OPEN RESUME
            </div>
            <div className="inline-block p-3 bg-white">
              <QRCodeSVG value={siteUrl} size={180} level="M" includeMargin={false} />
            </div>
            <p className="font-mono-tech text-[10px]" style={{ color: "var(--muted)" }}>
              Opens Abhishek Jain&apos;s A4 Resume
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
