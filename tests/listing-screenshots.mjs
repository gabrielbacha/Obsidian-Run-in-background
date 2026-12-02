// Screenshots for the Obsidian Community listing, in an isolated, hidden Obsidian with a made-up vault.
//   OBSIDIAN_EXECUTABLE=/Applications/Obsidian.app/Contents/MacOS/Obsidian node tests/listing-screenshots.mjs <out-dir>
// Writes desktop-1..2.png (1200 × 800), captured at 2× and scaled down. Desktop only: the plugin is desktop only,
// and its tray menu is a native menu that a hidden window cannot capture, so both shots show its settings tab.
//
// Safety: the run must not change the real system. The plugin's data.json is seeded with "Launch on startup"
// off, so on load the login-vault registry (inside the throwaway profile) stays empty and the plugin never calls
// app.setLoginItemSettings, which acts on the shared Obsidian.app bundle. As a second guard the script replaces
// setLoginItemSettings in the test app's main process with a function that refuses and records the call, and it
// fails if anything tried. The tray icon lives only as long as the test process, which close() terminates.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { launchObsidian } from './obsidian-harness.mjs';

const OUT = process.argv[2];
if (!OUT) throw new Error('Usage: node tests/listing-screenshots.mjs <out-dir>');
mkdirSync(OUT, { recursive: true });

const SETTINGS = {
	pluginEnabled: true,
	launchOnStartup: false,
	hideOnLaunchMode: 'login',
	runInBackground: true,
	keepRunningAfterQuit: true,
	hideTaskbarIcon: false,
	createTrayIcon: true,
	trayIconImage: '',
	vaultBadge: 'WK',
	badgeBackgroundColor: '#0e7490',
};

const files = {
	'.obsidian/plugins/run-in-background/data.json': JSON.stringify(SETTINGS),
	'Welcome.md': '# Work notes\n\nMeeting notes, drafts and the reading list.\n',
	'Projects/Q3 roadmap.md': '# Q3 roadmap\n\n- Ship the onboarding checklist\n- Draft the pricing page\n',
	'Journal/2026-11-28.md': '# Friday\n\nLong walk, then cleared the inbox.\n',
};

// Obsidian 1.15 opens Settings in its own window by default; keep it a modal inside the hidden main window.
const { page, directory, close } = await launchObsidian({ files, app: { settingsPopoutWindow: false } });
let loginCalls = [];
try {
	const profile = path.join(directory, 'profile');
	// Second guard: no login item change can reach macOS from this run.
	await page.evaluate(() => {
		const load = window.require;
		const remote = (() => { try { return load('@electron/remote'); } catch { return load('electron').remote; } })();
		const install = remote.require('vm').runInThisContext(`(app => {
			const calls = [];
			app.setLoginItemSettings = (...args) => { calls.push(JSON.stringify(args)); throw new Error('Blocked by listing-screenshots.mjs'); };
			return () => JSON.stringify(calls);
		})`);
		window.__listingLoginCalls = install(remote.app);
	});
	const readLoginCalls = () => page.evaluate(() => JSON.parse(window.__listingLoginCalls()));

	const session = await page.context().newCDPSession(page);
	const size = { width: 1200, height: 800 };
	await session.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 2, mobile: false });
	const shot = async name => {
		await page.mouse.move(size.width - 2, size.height - 2);
		await page.waitForTimeout(700);
		const file = path.join(OUT, `${name}.png`);
		await page.screenshot({ path: file });
		execFileSync('sips', ['--resampleHeightWidth', String(size.height), String(size.width), file], { stdio: 'ignore' });
		console.log('Wrote', file);
	};

	await page.evaluate(async () => {
		const leaf = app.workspace.getLeaf();
		await leaf.openFile(app.vault.getAbstractFileByPath('Projects/Q3 roadmap.md'));
	});
	await page.waitForFunction(() => app.plugins.getPlugin('run-in-background')?.trayPreviewDataUrl, undefined, { timeout: 20000 });
	await page.evaluate(() => { app.setting.open(); app.setting.openTabById('run-in-background'); });
	const content = page.locator('.modal.mod-settings .vertical-tab-content');
	await content.getByText('Settings saved.', { exact: false }).waitFor({ state: 'visible' });
	const scrollTo = text => page.evaluate(text => {
		const content = document.querySelector('.modal.mod-settings .vertical-tab-content');
		const target = [...content.querySelectorAll('.setting-item')].find(item => item.querySelector('.setting-item-name')?.textContent?.trim() === text);
		if (!target) throw new Error(`No setting named ${text}`);
		content.scrollTop = target.offsetTop - content.offsetTop - 12;
	}, text);

	// Show the plugin's own entry, selected, in the settings sidebar.
	await page.evaluate(() => document.querySelector('.modal.mod-settings .vertical-tab-nav-item.is-active')?.scrollIntoView({ block: 'center' }));

	// Desktop 1: the window-management toggles (close hides, Quit keeps running, Dock icon, tray icon).
	await scrollTo('Window management');
	await shot('desktop-1');

	// Desktop 2: the tray icon presets and the vault badge with its colour and live preview.
	await scrollTo('Create tray icon');
	await shot('desktop-2');

	loginCalls = await readLoginCalls();
	const registry = path.join(profile, 'run-in-background', 'login-vaults');
	const markers = existsSync(registry) ? readdirSync(registry).filter(name => name.endsWith('.json')) : [];
	if (markers.length) throw new Error(`Unexpected login-vault markers: ${markers.join(', ')}`);
	console.log('PASS: no setLoginItemSettings call and no login-vault marker in the throwaway profile.');
} finally {
	await close();
}
if (loginCalls.length) throw new Error(`The plugin tried to change login items: ${loginCalls.join(' | ')}`);
