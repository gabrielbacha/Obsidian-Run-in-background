// Copies each finished build into the local development vault, so Obsidian
// loads the new bundle without an install step.
//
// The vault is found at ../Obsidian-Plugins-GB, its sibling folder under
// ~/HQ/Coding/Applications-GB/Obsidian-Plugins, or at OBSIDIAN_DEV_VAULT when
// that is set.
// A clone without that vault, or a build written somewhere other than the
// repository's main.js (an isolated test build), is not copied.
import { copyFile, mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const vault = process.env.OBSIDIAN_DEV_VAULT || path.resolve(root, '../Obsidian-Plugins-GB');
const files = ['main.js', 'manifest.json', 'styles.css'];

async function exists(file) {
	return stat(file).then(() => true, () => false);
}

export const devVault = {
	name: 'dev-vault',
	setup(build) {
		const outfile = path.resolve(root, build.initialOptions.outfile ?? '');
		if (outfile !== path.join(root, 'main.js')) return;
		build.onEnd(async (result) => {
			if (result.errors.length || !(await exists(path.join(vault, '.obsidian')))) return;
			const { id } = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
			const target = path.join(vault, '.obsidian', 'plugins', id);
			await mkdir(target, { recursive: true });
			await Promise.all(files.map(async (file) => {
				if (await exists(path.join(root, file))) await copyFile(path.join(root, file), path.join(target, file));
			}));
			console.log(`dev-vault: copied build to ${target}`);
		});
	},
};
