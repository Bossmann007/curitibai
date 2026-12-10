// Types for scripts/release.mjs, so the tests can import it (the script itself is plain JavaScript).
export const SECTIONS: string[];
export function parseFragment(name: string, text: string): { name: string; title: string | undefined; sections: Record<string, string>; errors: string[] };
type Files = { packageJson: string; packageLock: string; serverJson: string; changelog: string };
export function buildRelease(input: { version?: string; date: string; fragments: { name: string; text: string }[]; files: Files }): {
  errors: string[];
  version?: string;
  files?: Record<string, string>;
};
