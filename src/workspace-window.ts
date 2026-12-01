import type { BrowserWindow } from "electron";
import { resolveNativeHost } from "./native-host";

export interface WorkspaceChildWindowLike {
  electronWindow?: BrowserWindow;
  require?: (name: string) => unknown;
}

/**
 * Resolves the Electron BrowserWindow for an Obsidian WorkspaceWindow popout.
 * Non-workspace child windows (such as detached Settings or Export to PDF) never
 * trigger `workspace.on("window-open")` and are therefore left untouched.
 */
export function resolveWorkspaceBrowserWindow(childWindow: unknown): BrowserWindow | undefined {
  if (!childWindow || typeof childWindow !== "object") return undefined;
  const candidate = childWindow as WorkspaceChildWindowLike;
  if (candidate.electronWindow && typeof candidate.electronWindow.isDestroyed === "function") {
    return candidate.electronWindow.isDestroyed() ? undefined : candidate.electronWindow;
  }
  if (typeof candidate.require === "function") {
    const host = resolveNativeHost(candidate.require);
    const resolved = host.remote?.getCurrentWindow();
    if (resolved && !resolved.isDestroyed()) return resolved;
  }
  return undefined;
}
