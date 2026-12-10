export const formatShortDate = (timestamp: string, locale: string) => {
  return new Date(timestamp).toLocaleDateString(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

// 1024-based like most file UIs. Uses fixed unit symbols rather than Intl's
// unit style, whose CLDR short forms render as "byte"/"kB" in en.
export const formatFileSize = (bytes: number, locale: string) => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let unitIndex = 0;
  let value = bytes;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(value)} ${units[unitIndex]}`;
};

export const formatApprovalRequestDate = (
  timestamp: string,
  locale: string,
  monthFormat: Intl.DateTimeFormatOptions["month"] = "short"
) => {
  const date = new Date(timestamp);
  return `${date.toLocaleDateString(locale, {
    month: monthFormat,
    day: "numeric",
    year: "numeric",
  })} ${date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })}`;
};
