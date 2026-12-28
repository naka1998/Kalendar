import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { DownloadButton } from "./DownloadButton";

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("DownloadButton", () => {
  it("renders export button", () => {
    render(<DownloadButton />);
    expect(screen.getByText("保存")).toBeDefined();
  });

  it("button is not disabled by default", () => {
    render(<DownloadButton />);
    const button = screen.getByText("保存");
    expect(button.hasAttribute("disabled")).toBe(false);
  });

  it("shows dropdown menu on click", () => {
    render(<DownloadButton />);
    fireEvent.click(screen.getByText("保存"));
    expect(screen.getByText("印刷用（PDF）")).toBeDefined();
    expect(screen.getByText("途中保存（HTML）")).toBeDefined();
    expect(screen.queryByText("ZIP")).toBeNull();
  });

  it("closes dropdown on outside click", () => {
    render(<DownloadButton />);
    fireEvent.click(screen.getByText("保存"));
    expect(screen.getByText("印刷用（PDF）")).toBeDefined();
    fireEvent.mouseDown(document);
    expect(screen.queryByText("印刷用（PDF）")).toBeNull();
  });

  it("toggles menu open and closed", () => {
    render(<DownloadButton />);
    const button = screen.getByText("保存");
    fireEvent.click(button);
    expect(screen.getByText("印刷用（PDF）")).toBeDefined();
    fireEvent.click(button);
    expect(screen.queryByText("印刷用（PDF）")).toBeNull();
  });

  it("closes menu when clicking an export option", async () => {
    // Mock window.open for PDF mode
    vi.spyOn(window, "open").mockReturnValue(null);

    render(<DownloadButton />);
    fireEvent.click(screen.getByText("保存"));
    expect(screen.getByText("印刷用（PDF）")).toBeDefined();

    await act(async () => {
      fireEvent.click(screen.getByText("印刷用（PDF）"));
    });

    // Menu should close after clicking
    expect(screen.queryByText("途中保存（HTML）")).toBeNull();
  });

  it("triggers HTML export and creates download", async () => {
    render(<DownloadButton />);
    fireEvent.click(screen.getByText("保存"));

    // Mock needed for download
    const clicks: string[] = [];
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      const el = origCreateElement(tag);
      if (tag === "a") {
        Object.defineProperty(el, "click", {
          value: () => clicks.push("clicked"),
        });
      }
      return el;
    });

    await act(async () => {
      fireEvent.click(screen.getByText("途中保存（HTML）"));
    });

    expect(clicks).toContain("clicked");
    vi.restoreAllMocks();
  });
});
