import { t } from './locale';

// The four bottom-menu pages full screen (docs/design/nav-pages-full.md,
// producer 2026-12-01): a picture behind the whole page area, a header band
// with the page's name and one key number, a line saying what the page is
// for, then the page's own content. Design px inside the page area (from
// under the news bar to above the bottom menu), top-left origin.
export const FULL_PAGE = {
    // The page picture covers the area (cropped from its centre), softened.
    bgTint: '#F2ECE4',
    header: { x: 8, y: 6, w: 704, h: 92 },
    // Inside the header band: the name on the left, the number chip on the right.
    title: { x: 46, y: 6, w: 420, h: 80 },
    chip: { x: 492, y: 16, w: 186, h: 60 },
    chipIcon: { x: 8, y: 7, w: 46, h: 46 },
    chipText: { x: 58, y: 4, w: 118, h: 52 },
    // What the page is for, on a soft plate under the header.
    about: { x: 24, y: 104, w: 672, h: 48 },
    aboutPlate: '#3B1E0E',
    aboutOpacity: 150,
    // Where the page's content starts and its side margins.
    contentTop: 160,
    margin: 16,
    // Gaps between the hero card and the list, and under the list.
    gap: 12,
    bottomPad: 10,
    style: {
        title: { size: 42, color: '#FFFFFF', bold: true, display: true, outline: '#0B5E4D', outlineWidth: 2 },
        chip: { size: 30, color: '#FFFFFF', bold: true, display: true, outline: '#3A1E0C', outlineWidth: 1.5 },
        about: { size: 24, color: '#FFF6E2', bold: true },
        heroTitle: { size: 34, color: '#391909', bold: true },
        heroText: { size: 26, color: '#5A3A22', bold: true },
        heroGood: { size: 28, color: '#137609', bold: true },
        rowName: { size: 28, color: '#391909', bold: true },
        rowText: { size: 24, color: '#197300', bold: true },
        rowNote: { size: 22, color: '#6B5A4A', bold: true },
        chipSmall: { size: 22, color: '#FFFFFF', bold: true, outline: '#3A1E0C', outlineWidth: 1 },
        button: { size: 28, color: '#FFFAE7', bold: true, display: true, outline: '#1D5A12', outlineWidth: 2 },
    },
};

// Shared parts (art/kit.json, nav-pages round 1) and the page pictures,
// loaded when a page first opens.
export const PAGE_ART = {
    header: 'ui/kit/page_header',
    hero: 'ui/kit/page_hero',
    row: 'ui/kit/page_row',
    tile: 'ui/kit/page_tile',
    chip: 'ui/kit/page_chip',
    button: 'ui/stall/price_on',
    buttonOff: 'ui/stall/price_off',
    bg: { lab: 'ui/page/bg_lab', pantry: 'ui/page/bg_pantry', world: 'ui/page/bg_world', legacy: 'ui/page/bg_legacy' } as Record<string, string>,
};

// One line per page: what it gives the player (nav-pages-full.md 2b).
export const PAGE_ABOUT = {
    lab: t('研究新技术，这一轮的披萨卖得更快', 'Study new tricks so pizza sells faster this run'),
    pantry: t('每天开箱集配料，加成永久保留，重开也不丢', 'Open a crate daily; ingredient bonuses last for good'),
    world: t('在世界各地开分店，开满 12 家才能当世界首富', 'Open branches worldwide; all 12 make you the World\'s Richest'),
    legacy: t('重新开张换秘方点，秘方永久加成，每轮更快', 'Start over for recipe points; recipes make every run faster'),
};
