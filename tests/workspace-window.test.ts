import { describe, expect, it, vi } from "vitest";
import type { BrowserWindow } from "electron";
import { resolveWorkspaceBrowserWindow } from "../src/workspace-window";

describe("resolveWorkspaceBrowserWindow", () => {
  it("returns undefined for invalid or destroyed windows", () => {
    expect(resolveWorkspaceBrowserWindow(null)).toBeUndefined();
    expect(resolveWorkspaceBrowserWindow({})).toBeUndefined();
    const destroyed = { isDestroyed: () => true } as unknown as BrowserWindow;
    expect(resolveWorkspaceBrowserWindow({ electronWindow: destroyed })).toBeUndefined();
  });

  it("returns the active electronWindow exposed on an Obsidian popout window", () => {
    const active = { isDestroyed: () => false } as unknown as BrowserWindow;
    expect(resolveWorkspaceBrowserWindow({ electronWindow: active })).toBe(active);
  });

  it("falls back to resolving electron remote getCurrentWindow on the popout window", () => {
    const active = { isDestroyed: () => false } as unknown as BrowserWindow;
    const noop = () => {};
    const fakeElectron = {
      remote: {
        getCurrentWindow: () => active,
        require: (mod: string) => (mod === "vm" ? { runInThisContext: noop } : undefined),
        app: {
          on: noop,
          removeListener: noop,
          prependListener: noop,
          getName: noop,
          getPath: noop,
          relaunch: noop,
          quit: noop,
          getLoginItemSettings: noop,
          setLoginItemSettings: noop,
        },
        BrowserWindow: { getAllWindows: () => [active] },
        nativeImage: { createEmpty: noop },
        Menu: { buildFromTemplate: noop },
        Tray: vi.fn(),
      },
    };
    const childWindow = {
      require: (name: string) => (name === "electron" ? fakeElectron : undefined),
    };
    expect(resolveWorkspaceBrowserWindow(childWindow)).toBe(active);
  });
});
