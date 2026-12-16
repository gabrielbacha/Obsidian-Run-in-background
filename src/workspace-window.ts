import type { BrowserWindow } from "electron";
import { resolveNativeHost } from "./native-host";

export interface WorkspaceChildWindowLike {
  electronWindow?: BrowserWindow;
  require?: (name: string) => unknown;
}

/** The main window's `remote`: the popout is looked up through it, by id. */
export interface WindowLookup {
  BrowserWindow: { fromId?: (id: number) => BrowserWindow | null };
}

/**
 * Resolves the Electron BrowserWindow for an Obsidian WorkspaceWindow popout.
 * Non-workspace child windows (such as detached Settings or Export to PDF) never
 * trigger `workspace.on("window-open")` and are therefore left untouched.
 *
 * `electronWindow` is a proxy made by the popout's own `@electron/remote`. Calls and listeners that
 * the main window makes through that proxy run in the popout's context and break when it closes
 * (issue #3), so the window is looked up again through the main window's `remote` when one is given.
 */
export function resolveWorkspaceBrowserWindow(childWindow: unknown, lookup?: WindowLookup): BrowserWindow | undefined {
  if (!childWindow || typeof childWindow !== "object") return undefined;
  const candidate = childWindow as WorkspaceChildWindowLike;
  let found: BrowserWindow | undefined;
  if (candidate.electronWindow && typeof candidate.electronWindow.isDestroyed === "function") {
    found = candidate.electronWindow.isDestroyed() ? undefined : candidate.electronWindow;
  } else if (typeof candidate.require === "function") {
    const host = resolveNativeHost(candidate.require);
    const resolved = host.remote?.getCurrentWindow();
    if (resolved && !resolved.isDestroyed()) found = resolved;
  }
  if (!found || typeof lookup?.BrowserWindow.fromId !== "function") return found;
  const id = found.id;
  if (typeof id !== "number") return found;
  const own = lookup.BrowserWindow.fromId(id);
  return own && !own.isDestroyed() ? own : undefined;
}
