export const GUIDES_PATH: string;
export function renderGuides(guides: Record<string, unknown>): string;
export function buildGuidesFile(): Promise<string>;
export function sha256(text: string): string;
