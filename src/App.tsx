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

export default function App() {
  const resumeRef = useRef<HTMLDivElement>(null);
  const previewAreaRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Default = Static Black / Charcoal, toggle = Warm Light
  const [chromeTheme, setChromeTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("resume.chrome.editorial") === "light"
        ? "light"
        : "dark";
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
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        "content",
        chromeTheme === "light" ? "#F5F3EE" : "#0A0A0B",
      );
    }
  }, [chromeTheme]);

  const computeFitPageScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 320) - 28;
    const availH = (area ? area.clientHeight : window.innerHeight) - 56;
    return Math.max(
      0.45,
      Math.min(1.15, availW / A4_WIDTH, availH / A4_HEIGHT),
    );
  }, []);

  const computeFitWidthScale = useCallback(() => {
    const area = previewAreaRef.current;
    const availW = (area ? area.clientWidth : window.innerWidth - 320) - 36;
    return Math.max(0.5, Math.min(1.35, availW / A4_WIDTH));
  }, []);

  useEffect(() => {
    const updateEnv = () => {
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
    return () => window.removeEventListener("resize", updateEnv);
  }, [zoomMode, computeFitPageScale, computeFitWidthScale]);

  const handleToggleTheme = useCallback(() => {
    setChromeTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem("resume.chrome.editorial", next);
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
            doc
              .querySelectorAll('style, link[rel="stylesheet"]')
              .forEach((node) => {
                if (
                  node.tagName === "STYLE" &&
                  node.textContent?.includes("oklch")
                ) {
                  node.remove();
                } else if (node.tagName === "LINK") {
                  node.remove();
                }
              });
            const clonedInner = doc.querySelector(".a4-scale-inner") as HTMLElement | null;
            if (clonedInner) {
              clonedInner.style.transform = "none";
              clonedInner.style.width = `${A4_WIDTH}px`;
            }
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
              clonedSheet.style.fontFamily =
                "'Georgia', 'Times New Roman', serif";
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
    const url =
      typeof window !== "undefined" ? window.location.href : PROFILE.portfolio;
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
      className={`print-root min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row ${
        chromeTheme === "dark" ? "chrome-dark" : ""
      }`}
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-16 lg:bottom-5 right-4 z-50 px-3.5 py-2 rounded-[10px] border text-xs font-medium shadow-lg flex items-center gap-2"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--text)",
          }}
        >
          <Check
            className="w-3.5 h-3.5"
            style={{ color: "var(--status-dot)" }}
          />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ---------------- FIXED LEFT SIDEBAR (DESKTOP 320px) ---------------- */}
      <aside
        aria-label="Resume Controls & Profile"
        className="no-print hidden lg:block lg:w-[320px] shrink-0 h-screen border-r p-6 overflow-y-auto"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
        }}
      >
        <SidebarPanel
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
        className={`print-stage flex-1 min-w-0 min-h-0 relative flex flex-col items-center ${
          zoomMode !== "fit-page" && isDesktop
            ? "overflow-auto justify-start py-5 px-4"
            : "overflow-y-auto lg:overflow-hidden justify-start lg:justify-center p-2.5 sm:p-4 pb-20 lg:pb-4"
        }`}
      >
        {/* Neutral Pill Zoom Toolbar aligned to A4 sheet width */}
        <div
          className="no-print hidden lg:flex items-center justify-between mb-2.5 text-xs relative z-10 transition-[width] duration-150"
          style={{
            width: `${Math.max(A4_WIDTH * scale, 340)}px`,
            color: "var(--muted)",
          }}
        >
          <span className="font-mono-meta text-[11px]">
            {Math.round(scale * 100)}% · A4
          </span>

          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-full border shadow-xs"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
            }}
          >
            <button
              type="button"
              onClick={zoomOut}
              aria-label="Zoom out"
              title="Zoom out (-)"
              className="btn-quiet p-1.5 rounded-full cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={zoomIn}
              aria-label="Zoom in"
              title="Zoom in (+)"
              className="btn-quiet p-1.5 rounded-full cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span
              className="w-px h-3.5 mx-0.5"
              style={{ backgroundColor: "var(--border)" }}
            />
            <button
              type="button"
              onClick={() => setZoomMode("fit-width")}
              className="btn-quiet inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor:
                  zoomMode === "fit-width"
                    ? "var(--surface-alt)"
                    : "transparent",
                color:
                  zoomMode === "fit-width" ? "var(--accent)" : "var(--muted)",
              }}
            >
              <Maximize2 className="w-3 h-3" />
              <span>Fit width</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomMode("fit-page")}
              className="btn-quiet inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor:
                  zoomMode === "fit-page"
                    ? "var(--surface-alt)"
                    : "transparent",
                color:
                  zoomMode === "fit-page" ? "var(--accent)" : "var(--muted)",
              }}
            >
              <Minimize2 className="w-3 h-3" />
              <span>Fit page</span>
            </button>
          </div>
        </div>

        {/* Centered A4 Resume Sheet (Gentle fade-in < 240ms) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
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
            className="a4-scale-inner"
            style={
              isDesktop
                ? {
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    width: `${A4_WIDTH}px`,
                    transition:
                      "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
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
          className="no-print lg:hidden w-full max-w-[794px] mt-5 rounded-[12px] border p-5 relative z-10"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface)",
          }}
        >
          <SidebarPanel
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
          className="btn-download-editorial flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] text-xs font-medium cursor-pointer disabled:opacity-60"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-ink)",
          }}
        >
          {downloaded ? (
            <Check className="w-4 h-4" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>
            {isDownloading
              ? "Generating..."
              : downloaded
                ? "Downloaded ✓"
                : "Download Resume (PDF)"}
          </span>
        </button>
        <button
          type="button"
          onClick={handleShareLink}
          aria-label="Share resume link"
          className="btn-quiet px-4 py-2.5 rounded-[10px] border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-alt)",
            color: copiedLink ? "var(--accent)" : "var(--text)",
          }}
        >
          {copiedLink ? (
            <Check className="w-4 h-4" />
          ) : (
            <Share2 className="w-4 h-4" />
          )}
          <span>{copiedLink ? "Copied" : "Share"}</span>
        </button>
      </div>

      <Analytics />
    </div>
  );
}
