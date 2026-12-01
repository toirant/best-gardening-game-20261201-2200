// Mossgrove — configuration: the season, the crops, the tools and the tuning.
// Every number the game balances on lives here, so the rest of the code reads
// like the rules of the garden instead of a pile of magic constants.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The garden is four beds of six plots: two rows of plots per bed, a path
// between the beds, and a pond in the corner for refilling the can.
export const GARDEN = {
  cols: 6,
  rows: 4,
  plotWidth: 112,
  plotHeight: 118,
  gapX: 10,
  gapY: 12,
  originX: 216,
  originY: 96,
};

// One season of Spring, twenty-eight days. The market stall pays a bonus
// every seventh day, and the season ends after day twenty-eight.
export const SEASON = {
  name: 'Spring',
  days: 28,
  marketDayEvery: 7,
  marketBonus: 1.25,
  goalCoins: 600,
};

export const STARTING_COINS = 50;
export const STARTING_SEEDS = { sunpetal: 3, lettuce: 2, pepper: 0, moonmelon: 0, pumpkin: 0 };

// A crop pays off on its own schedule: fast cheap flowers for quick coins,
// slow heavy fruit for the big harvest. Water need is how much moisture a
// plot loses to that crop each night; thirsty crops stall when the soil dries.
export const CROPS = {
  sunpetal: {
    name: 'Sunpetal',
    seedPrice: 4,
    sellPrice: 9,
    growDays: 2,
    waterNeed: 25,
    leaf: '#5da244',
    fruit: '#f6c945',
    blurb: 'Quick and cheerful. Blooms in two days.',
  },
  lettuce: {
    name: 'Crisp Lettuce',
    seedPrice: 6,
    sellPrice: 14,
    growDays: 3,
    waterNeed: 30,
    leaf: '#7cc24a',
    fruit: '#a8d94e',
    blurb: 'Steady green. Three days to the table.',
  },
  pepper: {
    name: 'Ember Pepper',
    seedPrice: 10,
    sellPrice: 26,
    growDays: 4,
    waterNeed: 45,
    leaf: '#3f7d33',
    fruit: '#e2483a',
    blurb: 'Thirsty and proud. Worth the watering.',
  },
  moonmelon: {
    name: 'Moonmelon',
    seedPrice: 18,
    sellPrice: 55,
    growDays: 6,
    waterNeed: 40,
    leaf: '#4c8a3f',
    fruit: '#8fd0a0',
    blurb: 'Pale, sweet and slow. Six days of patience.',
  },
  pumpkin: {
    name: 'Golden Pumpkin',
    seedPrice: 30,
    sellPrice: 95,
    growDays: 8,
    waterNeed: 50,
    leaf: '#2f6b2a',
    fruit: '#f08a1d',
    blurb: 'The season star. Eight days, one big payday.',
  },
};

export const CROP_ORDER = ['sunpetal', 'lettuce', 'pepper', 'moonmelon', 'pumpkin'];

// Growth runs seed, sprout, growing, budding, then mature and ready to pick.
export const STAGES = ['seed', 'sprout', 'growing', 'budding', 'mature'];
export const STAGE_COUNT = STAGES.length;

// Tools, in belt order. Keys 1 to 4 pick them up; the watering can is the
// one the gardener carries in hand, and it runs dry.
export const TOOLS = {
  trowel: { name: 'Trowel', key: '1', blurb: 'Click a plot to plant the chosen seed.' },
  can: { name: 'Watering Can', key: '2', blurb: 'Click a plot to water it. Refill at the pond.' },
  basket: { name: 'Harvest Basket', key: '3', blurb: 'Click a ripe crop to pick it.' },
  shears: { name: 'Shears', key: '4', blurb: 'Click a weed or a grub to clear it.' },
};
export const TOOL_ORDER = ['trowel', 'can', 'basket', 'shears'];

export const CAN_CAPACITY = 100;
export const WATER_PER_POUR = 55;
export const MOISTURE_DRY_LINE = 20;

// A plot that is left alone can sprout a weed overnight, and a grub can move
// in and nibble a growing crop. Both are cleared with the shears.
export const WEED_CHANCE_PER_PLOT = 0.06;
export const GRUB_CHANCE_PER_DAY = 0.35;
export const GRUB_EATS_AFTER_DAYS = 2;

// Weather rolls each morning. Rain waters every bed for free; a sunny day
// dries the soil faster.
export const WEATHER = {
  sunny: { label: 'Sunny', sky: '#ffe9a8', dry: 12 },
  cloudy: { label: 'Cloudy', sky: '#dfe8ee', dry: 6 },
  rainy: { label: 'Rainy', sky: '#bcd6e8', dry: 0, rain: 50 },
};
export const WEATHER_ORDER = ['sunny', 'cloudy', 'rainy'];

// Palette: the garden's own greens, soil browns and cream panels.
export const PALETTE = {
  grass: '#7fae5a',
  grassDark: '#6b9a4b',
  path: '#d9c49a',
  soilDry: '#b98d5f',
  soilWet: '#6e4a2f',
  bedWood: '#8a6a45',
  panel: '#f7efdd',
  panelEdge: '#d8c9a3',
  ink: '#3a2f22',
  inkSoft: '#6d5b44',
  gold: '#e8a91c',
  water: '#4fa8d8',
  red: '#c94f3d',
};
