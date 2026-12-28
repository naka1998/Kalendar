import { useCallback, useRef, useState, useEffect } from "react";
import { useCalendarStore } from "@/stores/calendarStore";
import { generateSingleHtml } from "@/lib/htmlGenerator";
import { exportSettings } from "@/lib/settingsExport";
import { generateMonthRange } from "@/lib/dateUtils";
import { buildPageData } from "@/lib/buildPageData";
import { FONT_PRESETS } from "@/lib/fonts";
import type { HtmlGeneratorInput, DownloadMode } from "@/stores/types";

function buildInput(store: ReturnType<typeof useCalendarStore.getState>): HtmlGeneratorInput {
  const months = generateMonthRange(store.startMonth, store.endMonth);
  const font = FONT_PRESETS.find((f) => f.id === store.fontId) ?? FONT_PRESETS[0];
  const pages = months.map((monthKey) => buildPageData(monthKey, store));

  return {
    pages,
    orientation: store.orientation,
    fontFamily: font.family,
    fontWeight: store.fontWeight,
    googleFontsUrl: font.googleFontsUrl,
    calendarStyle: {
      contentAlignV: store.calendarStyle.contentAlignV,
      contentAlignH: store.calendarStyle.contentAlignH,
      imageAlignV: store.calendarStyle.imageAlignV,
      imageAlignH: store.calendarStyle.imageAlignH,
      pageMarginTop: store.calendarStyle.pageMarginTop,
      gridWidth: store.calendarStyle.gridWidth,
      layoutPreset: store.calendarStyle.layoutPreset,
      titlePosition: store.calendarStyle.titlePosition,
      titleOrder: store.calendarStyle.titleOrder,
      titleRule: store.calendarStyle.titleRule,
      weekdayAlign: store.calendarStyle.weekdayAlign,
      dayRuleH: store.calendarStyle.dayRuleH,
      dayRuleV: store.calendarStyle.dayRuleV,
      dayFrame: store.calendarStyle.dayFrame,
      dayAlignH: store.calendarStyle.dayAlignH,
      dayAlignV: store.calendarStyle.dayAlignV,
      monthFontSize: store.calendarStyle.monthFontSize,
      captionTitleFontSize: store.calendarStyle.captionTitleFontSize,
      captionBodyFontSize: store.calendarStyle.captionBodyFontSize,
      dayFontSize: store.calendarStyle.dayFontSize,
      weekdayFontSize: store.calendarStyle.weekdayFontSize,
      cellPadding: store.calendarStyle.cellPadding,
      headerGap: store.calendarStyle.headerGap,
    },
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function openPrintWindow(html: string) {
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (!win) {
    URL.revokeObjectURL(url);
    return;
  }
  win.onload = () => {
    win.print();
    URL.revokeObjectURL(url);
  };
}

const MODES: { value: DownloadMode; label: string }[] = [
  { value: "pdf", label: "印刷用（PDF）" },
  { value: "single-html", label: "途中保存（HTML）" },
];

export function DownloadButton() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const handleExport = useCallback((mode: DownloadMode) => {
    setMenuOpen(false);
    const store = useCalendarStore.getState();
    const input = buildInput(store);

    if (mode === "pdf") {
      const html = generateSingleHtml(input);
      openPrintWindow(html);
    } else {
      const html = generateSingleHtml(input, exportSettings(store));
      const blob = new Blob([html], { type: "text/html" });
      downloadBlob(blob, "calendar.html");
    }
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        className="rounded-lg bg-[#005bc4] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#004ba3]"
      >
        保存
      </button>

      {/* Dropdown menu */}
      {menuOpen && (
        <div className="glass-panel absolute right-0 top-full z-50 mt-2 w-52 rounded-xl p-1 shadow-lg">
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => handleExport(m.value)}
              className="flex w-full flex-col items-start rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-container-high"
            >
              <span className="text-sm font-medium text-on-surface">{m.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
