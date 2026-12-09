// Force reload (app:reload) with Run in Background on must leave a working window.
// Run: OBSIDIAN_EXECUTABLE=/Applications/Obsidian.app/Contents/MacOS/Obsidian OBSIDIAN_TEST_VISIBLE=1 node tests/reload-crash.mjs
import { launchObsidian } from './obsidian-harness.mjs';
const rounds = Number(process.env.RELOADS ?? 3);
// The settings of the vault where the crash was seen: no tray, no background, no keep running.
const settings = { pluginEnabled: true, launchOnStartup: false, hideOnLaunchMode: 'never', runInBackground: false, keepRunningAfterQuit: false, hideTaskbarIcon: false, createTrayIcon: false, vaultBadge: 'YS', badgeBackgroundColor: '#141418' };
const files = { 'Note.md': '# Note\n' };
if (process.env.RELOAD_SETTINGS !== 'default') files['.obsidian/plugins/run-in-background/data.json'] = JSON.stringify(settings);
const { page, close } = await launchObsidian({ files });
let crashed = false;
page.on('crash', () => { crashed = true; });
try {
  for (let round = 1; round <= rounds; round++) {
    await page.evaluate(() => { setTimeout(() => app.commands.executeCommandById('app:reload'), 50); });
    await new Promise(resolve => setTimeout(resolve, 1500));
    if (crashed) throw new Error(`FAIL: renderer crashed on reload ${round}`);
    await page.waitForFunction(() => window.app?.workspace?.layoutReady && app.plugins.getPlugin('run-in-background')?._loaded, undefined, { timeout: 20000 });
    const ok = await page.evaluate(() => Boolean(document.querySelector('.workspace')));
    if (!ok) throw new Error(`FAIL: no workspace after reload ${round}`);
    console.log(`PASS: reload ${round} left a working window`);
  }
} finally { await close(); }
