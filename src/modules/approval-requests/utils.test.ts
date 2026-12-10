import { formatFileSize, formatShortDate } from "./utils";

describe("formatShortDate", () => {
  it("formats a timestamp as a short locale date without time", () => {
    expect(formatShortDate("2026-12-09T12:00:00Z", "en-us")).toBe(
      "Dec 09, 2026"
    );
  });
});

describe("formatFileSize", () => {
  it("formats bytes without decimals", () => {
    expect(formatFileSize(24, "en-us")).toBe("24 B");
  });

  it("formats kilobytes and megabytes with up to two decimals", () => {
    expect(formatFileSize(1536, "en-us")).toBe("1.5 KB");
    expect(formatFileSize(3082830, "en-us")).toBe("2.94 MB");
  });

  it("does not overflow past the largest unit", () => {
    expect(formatFileSize(2 * 1024 ** 4, "en-us")).toBe("2 TB");
  });
});
