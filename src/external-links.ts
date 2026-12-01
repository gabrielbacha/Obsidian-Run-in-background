export const WEBSITE_URL = "https://mindfulapps.xyz/run-in-background/?utm_source=obsidian_app&utm_medium=referral&utm_campaign=obsidian_assets&utm_content=run_in_background_settings";
export const FEATURE_REQUEST_URL = "https://github.com/gabrielbacha/Obsidian-Run-in-background/issues/new?template=feature_request.yml";
export const BUG_REPORT_URL = "https://github.com/gabrielbacha/Obsidian-Run-in-background/issues/new?template=bug_report.yml";
export const MORE_PLUGINS_URL = "https://mindfulapps.xyz/obsidian/?utm_source=obsidian_app&utm_medium=referral&utm_campaign=obsidian_assets";
export const GITHUB_REPO_URL = "https://github.com/gabrielbacha/Obsidian-Run-in-background";
export const STAR_ON_GITHUB_LABEL = "Star on GitHub";

export const ABOUT_AND_FEEDBACK = {
  heading: "About and feedback",
  name: "Run in Background by Mindful Apps",
  description: "Explore more tools at mindfulapps.xyz.",
  websiteLabel: "Visit website",
  morePluginsLabel: "More plugins",
  featureRequestLabel: "Request a feature",
  bugReportLabel: "Report a bug",
} as const;

export interface CompanionToolLink {
  readonly name: string;
  readonly description: string;
  readonly label: string;
  readonly url: string;
}

export const COMPANION_TOOLS: readonly CompanionToolLink[] = [
  {
    name: "Trash Explorer for Sync",
    description: "Search, filter, preview, and restore files deleted through Obsidian Sync.",
    label: "Open in Obsidian",
    url: "obsidian://show-plugin?id=trash-explorer-for-sync",
  },
  {
    name: "Better Search",
    description: "Fast typo-tolerant fuzzy search for notes, file names, and content with live preview.",
    label: "Open in Obsidian",
    url: "obsidian://show-plugin?id=better-search",
  },
];
