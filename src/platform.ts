import { invoke } from "@tauri-apps/api/core";

// Platform flag for the few places the UI differs between Windows and Linux.
export const isLinux = /Linux/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent);

if (isLinux) {
  document.documentElement.classList.add('platform-linux');
}

// WebView2 applies the Windows "Text size" accessibility scale on top of the monitor DPI, so
// window.devicePixelRatio can differ from the window scale Tauri reports. The Rust hit-tester
// converts the rects this page reports with this factor; without it the dock and notch stay
// click-through and nothing responds to the mouse.
let lastReportedScale = 0;

export function reportUiScale() {
  const scale = window.devicePixelRatio || 1;
  if (Math.abs(scale - lastReportedScale) < 0.001) return;
  lastReportedScale = scale;
  invoke("report_ui_scale", { scale }).catch(() => {
    lastReportedScale = 0;
  });
}

reportUiScale();
window.addEventListener("resize", reportUiScale);
