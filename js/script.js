const EVENT_START = new Date("2026-07-08T19:30:00+07:00");
const EVENT_END = new Date("2026-07-08T22:00:00+07:00");
const LOCATION = "MEAT & MEET - Vincom Đồng Khởi, Tầng B2, 72 Lê Thánh Tôn – 45A Lý Tự Trọng, P. Bến Nghé, Q.1, TP.HCM";

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateCountdown() {
  const diff = EVENT_START.getTime() - Date.now();
  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
  };
  if (diff <= 0) {
    els.days.textContent = "🎉";
    els.hours.textContent = "--";
    els.mins.textContent = "--";
    els.secs.textContent = "--";
    return;
  }
  const totalSecs = Math.floor(diff / 1000);
  els.days.textContent = pad(Math.floor(totalSecs / 86400));
  els.hours.textContent = pad(Math.floor((totalSecs % 86400) / 3600));
  els.mins.textContent = pad(Math.floor((totalSecs % 3600) / 60));
  els.secs.textContent = pad(totalSecs % 60);
}

function toIcsDate(date) {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `DTSTART:${toIcsDate(EVENT_START)}`,
    `DTEND:${toIcsDate(EVENT_END)}`,
    "SUMMARY:Sinh nhật Anh Quang",
    `LOCATION:${LOCATION}`,
    "DESCRIPTION:Xem đường đi: https://share.google/gV5mIwLmxamMKrIza",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sinh-nhat-anh-quang.ics";
  a.click();
  URL.revokeObjectURL(url);
}

updateCountdown();
setInterval(updateCountdown, 1000);
document.getElementById("addCalendar").addEventListener("click", downloadIcs);
document.getElementById("addCalendarIcon").addEventListener("click", downloadIcs);
