import { useCallback, useEffect, useRef, useState } from "react";
import { Analytics, track } from "@vercel/analytics/react";
import { motion, useReducedMotion } from "framer-motion";
import html2pdf from "html2pdf.js";
import {
  Check,
  Download,
  Maximize2,
  Minimize2,
  Moon,
  Printer,
  Sun,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { A4ResumeSheet, A4_HEIGHT, A4_WIDTH } from "./components/A4ResumeSheet";
import { SidebarPanel } from "./components/SidebarPanel";
import { PROFILE } from "./data/resumeData";

type ZoomMode = "fit-page" | "fit-width" | "custom";

const FULL_NAME = "ABHIISHEK JAIN";
const FULL_ROLE = "FULL-STACK × AI/ML × DEVOPS";

export default function App() {
  const resumeRef = useRef<HTMLDivElement>(null);
  const previewAreaRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [chromeTheme, setChromeTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("resume.chrome") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [zoomMode, setZoomMode] = useState<ZoomMode>("fit-page");
  const [scale, setScale] = useState(1);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );

  // Subtle boot-up typing effect (< 1.0s), skipped for prefers-reduced-motion
  const [typedName, setTypedName] = useState(() => (prefersReducedMotion ? FULL_NAME : ""));
  const [typedRole, setTypedRole] = useState(() => (prefersReducedMotion ? FULL_ROLE : ""));

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2200);
  }, []);

  useEffect(() => {
    try {
      track("resume_viewed");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedName(FULL_NAME);
      setTypedRole(FULL_ROLE);
      return;
    }
    let step = 0;
    const total = FULL_NAME.length + FULL_ROLE.length;
    const timer = window.setInterval(() => {
      step += 2;
      setTypedName(FULL_NAME.slice(0, Math.min(step, FULL_NAME.length)));
      if (step > FULL_NAME.length) {
        setTypedRole(FULL_ROLE.slice(0, Math.min(step - FULL_NAME.length, FULL_ROLE.length)));
      }
      if (step >= total) {
        window.clearInterval(timer);
      }
    }, 28);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const computeFitPageScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 340) - 56;
    const availH = (area ? area.clientHeight : window.innerHeight) - 72;
    return Math.max(0.45, Math.min(1, availW / A4_WIDTH, availH / A4_HEIGHT));
  }, []);

  const computeFitWidthScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 340) - 56;
    return Math.max(0.5, Math.min(1.35, availW / A4_WIDTH));
  }, []);

  useEffect(() => {
    const updateScale = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (!desktop) {
        setScale(1);
        return;
      }
      if (zoomMode === "fit-page") {
        setScale(computeFitPageScale());
      } else if (zoomMode === "fit-width") {
        setScale(computeFitWidthScale());
      }
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [zoomMode, computeFitPageScale, computeFitWidthScale]);

  const handleToggleTheme = useCallback(() => {
    setChromeTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("resume.chrome", next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const handleDownloadPDF = useCallback(async () => {
    if (!resumeRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      const opt = {
        margin: 0,
        filename: "Abhishek_Jain_Resume.pdf",
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          logging: false,
          backgroundColor: "#ffffff",
          windowWidth: A4_WIDTH,
          onclone: (doc: Document) => {
            doc.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
              if (node.tagName === "STYLE" && node.textContent?.includes("oklch")) {
                node.remove();
              } else if (node.tagName === "LINK") {
                node.remove();
              }
            });
            const clonedSheet = doc.getElementById("resume-a4-sheet");
            if (clonedSheet) {
              clonedSheet.style.transform = "none";
              clonedSheet.style.width = `${A4_WIDTH}px`;
              clonedSheet.style.height = `${A4_HEIGHT - 1}px`;
              clonedSheet.style.minHeight = `${A4_HEIGHT - 1}px`;
              clonedSheet.style.overflow = "hidden";
              clonedSheet.style.padding = "32px 42px";
              clonedSheet.style.backgroundColor = "#ffffff";
              clonedSheet.style.color = "#1e293b";
              clonedSheet.style.fontFamily = "'Georgia', 'Times New Roman', serif";
              clonedSheet.style.boxSizing = "border-box";
              clonedSheet.style.boxShadow = "none";
              clonedSheet.style.border = "none";
            }
          },
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait" as const,
        },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      };

      await html2pdf().set(opt).from(resumeRef.current).save();
      setDownloaded(true);
      showToast("Downloaded Abhishek_Jain_Resume.pdf");
      try {
        track("resume_downloaded");
      } catch {
        /* ignore */
      }
      window.setTimeout(() => setDownloaded(false), 2400);
    } catch (error) {
      console.error("PDF generation failed:", error);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  }, [isDownloading, showToast]);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email);
    setCopiedEmail(true);
    showToast("Email copied");
    try {
      track("link_clicked", { target: "copy_email" });
    } catch {
      /* ignore */
    }
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, [showToast]);

  const handleShareLink = useCallback(async () => {
    const url = typeof window !== "undefined" ? window.location.href : PROFILE.portfolio;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Abhishek Jain — Resume",
          text: "View and download Abhishek Jain's A4 resume.",
          url,
        });
        track("link_clicked", { target: "share_native" });
        return;
      } catch {
        /* fall back to clipboard */
      }
    }
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    showToast("Resume link copied");
    try {
      track("link_clicked", { target: "copy_link" });
    } catch {
      /* ignore */
    }
    window.setTimeout(() => setCopiedLink(false), 2000);
  }, [showToast]);

  const handleTrackLink = useCallback((target: string) => {
    try {
      track("link_clicked", { target });
    } catch {
      /* ignore */
    }
  }, []);

  const zoomIn = useCallback(() => {
    setZoomMode("custom");
    setScale((s) => Math.min(1.4, Math.round((s + 0.1) * 100) / 100));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomMode("custom");
    setScale((s) => Math.max(0.45, Math.round((s - 0.1) * 100) / 100));
  }, []);

  // Keyboard shortcuts: D = Download, P = Print, Z = Toggle Fit Page / Fit Width, +/- = Zoom
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "d") {
        e.preventDefault();
        void handleDownloadPDF();
      } else if (k === "p") {
        e.preventDefault();
        window.print();
      } else if (k === "z") {
        e.preventDefault();
        setZoomMode((m) => (m === "fit-page" ? "fit-width" : "fit-page"));
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDownloadPDF, zoomIn, zoomOut]);

  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row ${
        chromeTheme === "light" ? "chrome-light" : ""
      }`}
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 px-3.5 py-2 border font-mono-tech text-xs font-bold shadow-xl flex items-center gap-2"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--accent)",
            color: "var(--accent)",
          }}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ---------------- MOBILE STICKY TOP BAR ---------------- */}
      <header
        className="no-print lg:hidden sticky top-0 z-40 border-b px-3 sm:px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] flex items-center justify-between gap-2 backdrop-blur-sm"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-xs sm:text-sm tracking-tight truncate" style={{ color: "var(--text)" }}>
              ABHIISHEK JAIN
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
              style={{ backgroundColor: "var(--accent)" }}
            />
          </div>
          <div className="font-mono-tech text-[9.5px] sm:text-[10px] truncate" style={{ color: "var(--muted)" }}>
            FULL-STACK × AI/ML × DEVOPS
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={`Switch to ${chromeTheme === "dark" ? "light" : "dark"} chrome`}
            className="p-1.5 border cursor-pointer"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            {chromeTheme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print Resume"
            className="p-1.5 border cursor-pointer"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--text)",
            }}
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="btn-download-primary inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 font-mono-tech text-[10px] sm:text-[10.5px] font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60 shrink-0"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            {isDownloading ? "..." : downloaded ? "DONE ✓" : "DOWNLOAD PDF"}
          </button>
        </div>
      </header>

      {/* ---------------- FIXED LEFT SIDEBAR (DESKTOP 320-340px) ---------------- */}
      <aside
        aria-label="Resume Controls & Profile"
        className="no-print hidden lg:block lg:w-[320px] xl:w-[340px] shrink-0 h-screen border-r blueprint-grid p-5 overflow-y-auto"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
        }}
      >
        <SidebarPanel
          typedName={typedName}
          typedRole={typedRole}
          isDownloading={isDownloading}
          downloaded={downloaded}
          copiedEmail={copiedEmail}
          copiedLink={copiedLink}
          chromeTheme={chromeTheme}
          onToggleTheme={handleToggleTheme}
          onDownload={handleDownloadPDF}
          onPrint={() => window.print()}
          onCopyEmail={handleCopyEmail}
          onShareLink={handleShareLink}
          onTrackLink={handleTrackLink}
        />
      </aside>

      {/* ---------------- MAIN RESUME PREVIEW AREA ---------------- */}
      <main
        ref={previewAreaRef}
        className={`print-stage flex-1 min-w-0 min-h-0 relative blueprint-grid flex flex-col items-center ${
          zoomMode !== "fit-page" && isDesktop
            ? "overflow-auto justify-start py-6 px-4"
            : "overflow-y-auto lg:overflow-hidden justify-start lg:justify-center p-2.5 sm:p-5 lg:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]"
        }`}
      >
        {/* Ambient spotlight behind A4 sheet */}
        <div
          className="no-print pointer-events-none absolute inset-0"
          style={{
            background:
              chromeTheme === "dark"
                ? "radial-gradient(circle at 50% 48%, rgba(200, 255, 41, 0.05), transparent 58%)"
                : "radial-gradient(circle at 50% 48%, rgba(22, 163, 74, 0.05), transparent 58%)",
          }}
        />

        {/* Desktop Zoom Toolbar */}
        <div
          className="no-print hidden lg:flex items-center justify-between w-full max-w-[840px] mb-2.5 px-1 font-mono-tech text-[10px] tracking-[0.14em] relative z-10"
          style={{ color: "var(--muted)" }}
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5" style={{ backgroundColor: "var(--accent)" }} />
            <span>A4 PORTRAIT · 210 × 297 MM · {Math.round(scale * 100)}%</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={zoomOut}
              aria-label="Zoom out"
              title="Zoom out (-)"
              className="p-1 border cursor-pointer"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface)",
                color: "var(--text)",
              }}
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={zoomIn}
              aria-label="Zoom in"
              title="Zoom in (+)"
              className="p-1 border cursor-pointer"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface)",
                color: "var(--text)",
              }}
            >
              <ZoomIn className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode("fit-width")}
              className="inline-flex items-center gap-1 px-2 py-1 border cursor-pointer"
              style={{
                borderColor: zoomMode === "fit-width" ? "var(--accent)" : "var(--border-strong)",
                backgroundColor: "var(--surface)",
                color: zoomMode === "fit-width" ? "var(--accent)" : "var(--text)",
              }}
            >
              <Maximize2 className="w-3 h-3" />
              <span>FIT WIDTH</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomMode("fit-page")}
              className="inline-flex items-center gap-1 px-2 py-1 border cursor-pointer"
              style={{
                borderColor: zoomMode === "fit-page" ? "var(--accent)" : "var(--border-strong)",
                backgroundColor: "var(--surface)",
                color: zoomMode === "fit-page" ? "var(--accent)" : "var(--text)",
              }}
            >
              <Minimize2 className="w-3 h-3" />
              <span>FIT PAGE</span>
              <kbd className="text-[9px] ml-0.5" style={{ color: "var(--muted)" }}>
                Z
              </kbd>
            </button>
          </div>
        </div>

        {/* Centered A4 Resume Sheet (Shown FIRST above the fold on mobile & desktop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="a4-scale-wrapper shrink-0 relative z-10"
          style={
            isDesktop
              ? {
                  width: `${A4_WIDTH * scale}px`,
                  height: `${A4_HEIGHT * scale}px`,
                }
              : { width: "100%", maxWidth: `${A4_WIDTH}px` }
          }
        >
          <div
            style={
              isDesktop
                ? {
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    width: `${A4_WIDTH}px`,
                  }
                : undefined
            }
          >
            <A4ResumeSheet sheetRef={resumeRef} />
          </div>
        </motion.div>

        {/* Mobile: Sidebar content (actions, highlights, tech stack, links, QR) placed BELOW the resume */}
        <section
          aria-label="Resume Controls & Highlights"
          className="no-print lg:hidden w-full max-w-[794px] mt-5 border p-4"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface)",
          }}
        >
          <SidebarPanel
            typedName={typedName}
            typedRole={typedRole}
            isDownloading={isDownloading}
            downloaded={downloaded}
            copiedEmail={copiedEmail}
            copiedLink={copiedLink}
            chromeTheme={chromeTheme}
            onToggleTheme={handleToggleTheme}
            onDownload={handleDownloadPDF}
            onPrint={() => window.print()}
            onCopyEmail={handleCopyEmail}
            onShareLink={handleShareLink}
            onTrackLink={handleTrackLink}
          />
        </section>
      </main>

      <Analytics />
    </div>
  );
}
