import { useCallback, useEffect, useRef, useState } from "react";
import { Analytics, track } from "@vercel/analytics/react";
import { motion, useReducedMotion } from "framer-motion";
import html2pdf from "html2pdf.js";
import {
  Check,
  Download,
  Maximize2,
  Minimize2,
  Share2,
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
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [isFinePointer, setIsFinePointer] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(pointer: fine)").matches : true
  );
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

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
    }, 24);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const computeFitPageScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 330) - 28;
    const availH = (area ? area.clientHeight : window.innerHeight - 24) - 48;
    return Math.max(0.45, Math.min(1.12, availW / A4_WIDTH, availH / A4_HEIGHT));
  }, []);

  const computeFitWidthScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 330) - 36;
    return Math.max(0.5, Math.min(1.35, availW / A4_WIDTH));
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const updateEnv = () => {
      setIsFinePointer(mq.matches);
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

    updateEnv();
    window.addEventListener("resize", updateEnv);
    mq.addEventListener?.("change", updateEnv);
    return () => {
      window.removeEventListener("resize", updateEnv);
      mq.removeEventListener?.("change", updateEnv);
    };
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

  // Keyboard shortcuts: D = Download, P = Print, Z = Fit Page/Width, +/- = Zoom
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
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

  const handleSheetMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !isFinePointer || prefersReducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5; // -0.5..0.5
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({
      rx: Math.round(-ny * 4 * 100) / 100, // max ~2 deg
      ry: Math.round(nx * 4 * 100) / 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex flex-col ${
        chromeTheme === "light" ? "chrome-light" : ""
      }`}
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* Thin Terminal Status Bar */}
      <div
        className="no-print shrink-0 h-6 px-3 sm:px-4 border-b flex items-center justify-between font-mono-tech text-[9.5px] tracking-[0.16em]"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
          color: "var(--muted)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
          <span style={{ color: "var(--text)" }}>RESUME.PDF · A4 · Updated Dec 2026</span>
        </div>
        <span className="hidden sm:inline">ATS READY · 210 × 297 MM</span>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-16 lg:bottom-5 right-4 z-50 px-3.5 py-2 border font-mono-tech text-xs font-bold shadow-xl flex items-center gap-2"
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

      {/* Main 2-Panel Container */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* ---------------- FIXED LEFT SIDEBAR (DESKTOP 320px) ---------------- */}
        <aside
          aria-label="Resume Controls & Profile"
          className="no-print hidden lg:block lg:w-[320px] shrink-0 h-full border-r blueprint-grid p-5 overflow-y-auto"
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

        {/* ---------------- MAIN RESUME STAGE ---------------- */}
        <main
          ref={previewAreaRef}
          className={`print-stage flex-1 min-w-0 min-h-0 relative blueprint-grid flex flex-col items-center ${
            zoomMode !== "fit-page" && isDesktop
              ? "overflow-auto justify-start py-4 px-4"
              : "overflow-y-auto lg:overflow-hidden justify-start lg:justify-center p-2.5 sm:p-4 pb-20 lg:pb-4"
          }`}
        >
          {/* Subtle scanlines + radial vignette over stage */}
          <div className="no-print pointer-events-none absolute inset-0 stage-scanlines" />
          <div className="no-print pointer-events-none absolute inset-0 stage-vignette" />

          {/* Compact Desktop Zoom Bar */}
          <div
            className="no-print hidden lg:flex items-center justify-between w-full max-w-[840px] mb-2 px-1 font-mono-tech text-[10px] tracking-[0.14em] relative z-10"
            style={{ color: "var(--muted)" }}
          >
            <span>{Math.round(scale * 100)}%</span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={zoomOut}
                aria-label="Zoom out"
                title="Zoom out (-)"
                className="btn-refined p-1 border cursor-pointer"
                style={{
                  borderColor: "var(--border)",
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
                className="btn-refined p-1 border cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--text)",
                }}
              >
                <ZoomIn className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setZoomMode("fit-width")}
                className="btn-refined inline-flex items-center gap-1 px-2 py-1 border cursor-pointer"
                style={{
                  borderColor: zoomMode === "fit-width" ? "var(--accent)" : "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: zoomMode === "fit-width" ? "var(--accent)" : "var(--text)",
                }}
              >
                <Maximize2 className="w-3 h-3" />
                <span>WIDTH</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomMode("fit-page")}
                className="btn-refined inline-flex items-center gap-1 px-2 py-1 border cursor-pointer"
                style={{
                  borderColor: zoomMode === "fit-page" ? "var(--accent)" : "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: zoomMode === "fit-page" ? "var(--accent)" : "var(--text)",
                }}
              >
                <Minimize2 className="w-3 h-3" />
                <span>FIT</span>
                <kbd className="text-[9px] ml-0.5" style={{ color: "var(--muted)" }}>
                  Z
                </kbd>
              </button>
            </div>
          </div>

          {/* Centered A4 Resume Sheet (Fades/scales in from 0.98, subtle 3D tilt on desktop hover) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.26, delay: prefersReducedMotion ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="a4-scale-wrapper shrink-0 relative z-10"
            onMouseMove={handleSheetMouseMove}
            onMouseLeave={resetTilt}
            style={
              isDesktop
                ? {
                    width: `${A4_WIDTH * scale}px`,
                    height: `${A4_HEIGHT * scale}px`,
                    perspective: "1200px",
                  }
                : { width: "100%", maxWidth: `${A4_WIDTH}px` }
            }
          >
            <div
              style={
                isDesktop
                  ? {
                      transform: `scale(${scale}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                      transformOrigin: "top left",
                      width: `${A4_WIDTH}px`,
                      transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }
                  : undefined
              }
            >
              <A4ResumeSheet sheetRef={resumeRef} />
            </div>
          </motion.div>

          {/* Mobile: Sidebar content BELOW the resume */}
          <section
            aria-label="Resume Controls & Highlights"
            className="no-print lg:hidden w-full max-w-[794px] mt-5 border p-4 relative z-10"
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
      </div>

      {/* ---------------- MOBILE STICKY BOTTOM BAR (Download + Share) ---------------- */}
      <div
        className="no-print lg:hidden fixed inset-x-0 bottom-0 z-40 border-t px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center gap-2 backdrop-blur-md"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
        }}
      >
        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="btn-download-primary flex-1 flex items-center justify-center gap-2 py-2.5 font-mono-tech text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-ink)",
          }}
        >
          {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          {isDownloading ? "GENERATING..." : downloaded ? "DOWNLOADED ✓" : "DOWNLOAD PDF"}
        </button>
        <button
          type="button"
          onClick={handleShareLink}
          aria-label="Share resume link"
          className="btn-refined px-4 py-2.5 border font-mono-tech text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--surface-alt)",
            color: copiedLink ? "var(--accent)" : "var(--text)",
          }}
        >
          {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          <span>{copiedLink ? "COPIED" : "SHARE"}</span>
        </button>
      </div>

      <Analytics />
    </div>
  );
}
