// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import clubhouse from './clubhouse.mjs';
import arcade from './arcade.mjs';
import chalk from './chalk.mjs';
import broadcast from './broadcast.mjs';
import parchment from './parchment.mjs';

export const THEMES = Object.fromEntries([clubhouse, arcade, chalk, broadcast, parchment].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'clubhouse';
