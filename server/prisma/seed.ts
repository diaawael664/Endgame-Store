import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// ---------- helpers ----------
const enc = (s: string) => encodeURIComponent(s).replace(/%20/g, '+')
const cover = (t: string) => `https://placehold.co/600x800/0f0f17/e11d48/png?text=${enc(t)}`
const shot = (t: string, i: number) =>
  `https://placehold.co/1280x720/12121c/8b5cf6/png?text=${enc(t)}+Screen+${i}`

const TRAILERS = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
]

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const reqTier = (tier: 'low' | 'mid' | 'high') => {
  const map = {
    low: { os: 'Windows 10 64-bit', cpu: 'Intel Core i3-6100', ram: '4 GB', gpu: 'NVIDIA GTX 750 Ti', storage: '10 GB', directx: 'Version 11' },
    mid: { os: 'Windows 10 64-bit', cpu: 'Intel Core i5-8400', ram: '8 GB', gpu: 'NVIDIA GTX 1060 6GB', storage: '50 GB', directx: 'Version 12' },
    high: { os: 'Windows 11 64-bit', cpu: 'Intel Core i7-10700K', ram: '16 GB', gpu: 'NVIDIA RTX 3070', storage: '100 GB SSD', directx: 'Version 12' },
  }
  return map[tier]
}

const CATEGORIES = [
  { name: 'Action', slug: 'action', icon: 'Swords', description: 'Fast-paced combat, explosive set-pieces, and adrenaline-fuelled gameplay.' },
  { name: 'Adventure', slug: 'adventure', icon: 'Compass', description: 'Story-driven journeys across sprawling, unforgettable worlds.' },
  { name: 'RPG', slug: 'rpg', icon: 'Sparkles', description: 'Deep role-playing epics with character builds and branching choices.' },
  { name: 'Racing', slug: 'racing', icon: 'Car', description: 'High-octane racers, open-road cruisers, and pro sim driving.' },
  { name: 'Sports', slug: 'sports', icon: 'Trophy', description: 'Football, basketball, and every competition in between.' },
  { name: 'Horror', slug: 'horror', icon: 'Ghost', description: 'Survival scares, psychological dread, and things that go bump.' },
  { name: 'Strategy', slug: 'strategy', icon: 'Castle', description: 'Out-think your rivals in real-time and turn-based warfare.' },
  { name: 'Indie', slug: 'indie', icon: 'Gem', description: 'Bold, original games from independent studios.' },
  { name: 'Multiplayer', slug: 'multiplayer', icon: 'Users', description: 'Team up or face off online with players worldwide.' },
]

interface SeedGame {
  title: string
  genre: string
  categories: string[]
  developer: string
  publisher: string
  releaseDate: string
  platforms: string
  price: number
  discount: number
  rating: number
  reviewsCount: number
  stock: number
  tier: 'low' | 'mid' | 'high'
  short: string
  description: string
  flags?: Partial<Record<'featured' | 'trending' | 'newRelease' | 'bestSeller' | 'flashDeal', boolean>>
}

const GAMES: SeedGame[] = [
  // ---------------- Action ----------------
  { title: 'DOOM Eternal', genre: 'Action', categories: ['Action'], developer: 'id Software', publisher: 'Bethesda Softworks', releaseDate: '2020-03-20', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 39.99, discount: 40, rating: 4.7, reviewsCount: 8214, stock: 999, tier: 'mid', short: 'Rip and tear through Hell in the fastest shooter ever made.', description: 'Hell’s armies have invaded Earth. Become the Slayer in an epic single-player campaign to conquer demons across dimensions and stop the final destruction of humanity. The only thing they fear... is you.', flags: { featured: true, bestSeller: true, flashDeal: true } },
  { title: 'God of War', genre: 'Action', categories: ['Action', 'Adventure'], developer: 'Santa Monica Studio', publisher: 'Sony Interactive Entertainment', releaseDate: '2022-01-14', platforms: 'PC,PlayStation', price: 49.99, discount: 20, rating: 4.9, reviewsCount: 15420, stock: 999, tier: 'high', short: 'Kratos and Atreus journey through the realms of Norse mythology.', description: 'His vengeance against the Gods of Olympus far behind him, Kratos now lives as a man in the realm of Norse Gods and monsters. It is in this harsh, unforgiving world that he must fight to survive… and teach his son to do the same.', flags: { featured: true, trending: true, bestSeller: true } },
  { title: 'Devil May Cry 5', genre: 'Action', categories: ['Action'], developer: 'Capcom', publisher: 'Capcom', releaseDate: '2019-03-08', platforms: 'PC,PlayStation,Xbox', price: 29.99, discount: 50, rating: 4.6, reviewsCount: 6120, stock: 999, tier: 'mid', short: 'Stylish demon-slaying action returns with a vengeance.', description: 'The threat of demonic power has returned to menace the world once again. Take up arms as one of three distinct demon hunters, each with their own weapons and combat styles, and rank up your combos to the coveted SSS.', flags: { flashDeal: true } },
  { title: "Marvel's Spider-Man Remastered", genre: 'Action', categories: ['Action', 'Adventure'], developer: 'Insomniac Games', publisher: 'Sony Interactive Entertainment', releaseDate: '2022-08-12', platforms: 'PC,PlayStation', price: 59.99, discount: 15, rating: 4.8, reviewsCount: 9840, stock: 999, tier: 'high', short: 'Be Greater. Swing across a stunning open-world New York City.', description: 'In this remastered version of the acclaimed original, an experienced Peter Parker faces all-new threats in a vibrant Marvel’s New York. Web-swing through the city and take on iconic villains in fluid, acrobatic combat.', flags: { trending: true, bestSeller: true } },

  // ---------------- Adventure ----------------
  { title: 'The Legend of Zelda: Breath of the Wild', genre: 'Adventure', categories: ['Adventure', 'RPG'], developer: 'Nintendo EPD', publisher: 'Nintendo', releaseDate: '2017-03-03', platforms: 'Nintendo', price: 59.99, discount: 0, rating: 4.9, reviewsCount: 21030, stock: 999, tier: 'mid', short: 'Explore a vast, breathtaking open world of Hyrule.', description: 'Step into a world of discovery, exploration and adventure. Travel across vast fields, through forests and to mountain peaks as you discover what has become of the ruined kingdom of Hyrule in this open-air adventure.', flags: { featured: true, bestSeller: true } },
  { title: 'Uncharted: Legacy of Thieves', genre: 'Adventure', categories: ['Adventure', 'Action'], developer: 'Naughty Dog', publisher: 'Sony Interactive Entertainment', releaseDate: '2022-10-19', platforms: 'PC,PlayStation', price: 49.99, discount: 30, rating: 4.7, reviewsCount: 5410, stock: 999, tier: 'high', short: 'Two thrilling cinematic treasure-hunting adventures in one.', description: 'Embark on a globe-trotting journey through action-packed adventure to test the limits of Nathan Drake and Chloe Frazer. Chase clues, outwit rivals and survive high-stakes set pieces across the world.', flags: { trending: true, flashDeal: true } },
  { title: 'Red Dead Redemption 2', genre: 'Adventure', categories: ['Adventure', 'Action'], developer: 'Rockstar Games', publisher: 'Rockstar Games', releaseDate: '2019-11-05', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 60, rating: 4.8, reviewsCount: 18730, stock: 999, tier: 'high', short: 'An epic tale of life in America’s unforgiving heartland.', description: 'America, 1899. Arthur Morgan and the Van der Linde gang are outlaws on the run. With federal agents and the best bounty hunters in the nation massing on their heels, the gang must rob, steal and fight their way across the rugged heartland.', flags: { featured: true, bestSeller: true, flashDeal: true } },
  { title: 'It Takes Two', genre: 'Adventure', categories: ['Adventure', 'Multiplayer'], developer: 'Hazelight Studios', publisher: 'Electronic Arts', releaseDate: '2021-03-26', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 39.99, discount: 40, rating: 4.8, reviewsCount: 7320, stock: 999, tier: 'mid', short: 'A genre-bending co-op platformer built purely for two.', description: 'Embark on the craziest journey of your life in this award-winning co-op adventure. Play as the clashing couple Cody and May, transformed into dolls, and master a dazzling variety of gameplay as you work together to survive.', flags: { trending: true } },

  // ---------------- RPG ----------------
  { title: 'The Witcher 3: Wild Hunt', genre: 'RPG', categories: ['RPG', 'Adventure'], developer: 'CD Projekt Red', publisher: 'CD Projekt', releaseDate: '2015-05-19', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 39.99, discount: 70, rating: 4.9, reviewsCount: 32010, stock: 999, tier: 'mid', short: 'A story-driven open-world RPG set in a dark fantasy universe.', description: 'You are Geralt of Rivia, mercenary monster slayer. Before you stands a war-torn, monster-infested continent you can explore at will. Track down the Child of Prophecy in a vast open world rich with merchant cities and forgotten caverns.', flags: { featured: true, bestSeller: true, flashDeal: true } },
  { title: 'Elden Ring', genre: 'RPG', categories: ['RPG', 'Action'], developer: 'FromSoftware', publisher: 'Bandai Namco Entertainment', releaseDate: '2022-02-25', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 25, rating: 4.8, reviewsCount: 24560, stock: 999, tier: 'high', short: 'Rise, Tarnished, and be guided by grace in the Lands Between.', description: 'A vast world where open fields with a variety of situations and huge dungeons are seamlessly connected. As you explore, the joy of discovering unknown and overwhelming threats await you, leading to a high sense of accomplishment.', flags: { featured: true, trending: true, bestSeller: true } },
  { title: 'Cyberpunk 2077', genre: 'RPG', categories: ['RPG', 'Action'], developer: 'CD Projekt Red', publisher: 'CD Projekt', releaseDate: '2020-12-10', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 50, rating: 4.5, reviewsCount: 19870, stock: 999, tier: 'high', short: 'An open-world action-adventure set in Night City.', description: 'Cyberpunk 2077 is an open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary wrapped up in a do-or-die fight for survival. Customize your character and take on the corporations.', flags: { trending: true, flashDeal: true } },
  { title: 'Final Fantasy VII Remake Intergrade', genre: 'RPG', categories: ['RPG'], developer: 'Square Enix', publisher: 'Square Enix', releaseDate: '2021-12-16', platforms: 'PC,PlayStation', price: 69.99, discount: 35, rating: 4.7, reviewsCount: 8630, stock: 999, tier: 'high', short: 'The legendary RPG reborn with stunning visuals and combat.', description: 'A spectacular reimagining of one of the most visionary games ever. The story of this first game covers up to the escape from Midgar, and is centered on Cloud Strife, a mercenary who joins the eco-warrior group AVALANCHE.', flags: { newRelease: true } },
  { title: "Baldur's Gate 3", genre: 'RPG', categories: ['RPG', 'Strategy'], developer: 'Larian Studios', publisher: 'Larian Studios', releaseDate: '2023-08-03', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 10, rating: 4.9, reviewsCount: 27140, stock: 999, tier: 'high', short: 'Gather your party and return to the Forgotten Realms.', description: 'An epic tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power. Mysterious abilities are awakening inside you, drawn from a Mind Flayer parasite planted in your brain. Resist, and turn darkness against itself.', flags: { featured: true, trending: true, newRelease: true, bestSeller: true } },

  // ---------------- Racing ----------------
  { title: 'Forza Horizon 5', genre: 'Racing', categories: ['Racing'], developer: 'Playground Games', publisher: 'Xbox Game Studios', releaseDate: '2021-11-09', platforms: 'PC,Xbox', price: 59.99, discount: 45, rating: 4.8, reviewsCount: 12410, stock: 999, tier: 'high', short: 'Explore the vibrant open world of Mexico in 500+ cars.', description: 'Your greatest Horizon Adventure awaits. Explore the vibrant and ever-evolving open-world landscapes of Mexico with limitless, fun driving action in hundreds of the world’s greatest cars.', flags: { featured: true, flashDeal: true, bestSeller: true } },
  { title: 'Gran Turismo 7', genre: 'Racing', categories: ['Racing', 'Sports'], developer: 'Polyphony Digital', publisher: 'Sony Interactive Entertainment', releaseDate: '2022-03-04', platforms: 'PlayStation', price: 69.99, discount: 20, rating: 4.6, reviewsCount: 6910, stock: 999, tier: 'high', short: 'The real driving simulator returns, bigger than ever.', description: 'Whether you’re a competitive or casual racer, collector, tuner, livery designer or photographer, find your line with a staggering collection of game modes including fan-favorites like GT Campaign, Arcade and Driving School.', flags: { trending: true } },
  { title: 'Need for Speed Unbound', genre: 'Racing', categories: ['Racing', 'Action'], developer: 'Criterion Games', publisher: 'Electronic Arts', releaseDate: '2022-12-02', platforms: 'PC,PlayStation,Xbox', price: 49.99, discount: 55, rating: 4.3, reviewsCount: 3820, stock: 999, tier: 'high', short: 'Race the streets with a bold new graffiti-art style.', description: 'Every decision counts in NFS Unbound. Prove you’ve got what it takes to be the ultimate street racer as you make your mark on the world of Lakeshore with a fresh, expressive style and high-stakes weekly qualifiers.', flags: { flashDeal: true, newRelease: true } },

  // ---------------- Sports ----------------
  { title: 'EA Sports FC 24', genre: 'Sports', categories: ['Sports'], developer: 'EA Vancouver', publisher: 'EA Sports', releaseDate: '2023-09-29', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 69.99, discount: 30, rating: 4.2, reviewsCount: 9130, stock: 999, tier: 'mid', short: 'The world’s game with HyperMotionV and 19,000+ players.', description: 'EA Sports FC 24 welcomes you to The World’s Game — the most true-to-football experience ever, with authentic football powered by three cutting-edge technologies and thousands of licensed players and clubs.', flags: { newRelease: true, bestSeller: true } },
  { title: 'NBA 2K24', genre: 'Sports', categories: ['Sports'], developer: 'Visual Concepts', publisher: '2K', releaseDate: '2023-09-08', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 59.99, discount: 40, rating: 4.0, reviewsCount: 5210, stock: 999, tier: 'mid', short: 'Rise to the occasion in the ultimate basketball experience.', description: 'Answer the call of greatness in NBA 2K24. Rise to the occasion with best-in-class graphics and gameplay, competitive and cooperative online modes, and deep, diverse game modes for every kind of hoops fan.', flags: { flashDeal: true, newRelease: true } },
  { title: 'Rocket League', genre: 'Sports', categories: ['Sports', 'Multiplayer'], developer: 'Psyonix', publisher: 'Psyonix', releaseDate: '2015-07-07', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 0, discount: 0, rating: 4.5, reviewsCount: 14020, stock: 999, tier: 'low', short: 'Soccer meets driving in this free-to-play phenomenon.', description: 'Rocket League is a high-powered hybrid of arcade-style soccer and vehicular mayhem with easy-to-understand controls and fluid, physics-driven competition. Boost, jump and fly to score in this free-to-play smash hit.', flags: { trending: true, bestSeller: true } },

  // ---------------- Horror ----------------
  { title: 'Resident Evil 4', genre: 'Horror', categories: ['Horror', 'Action'], developer: 'Capcom', publisher: 'Capcom', releaseDate: '2023-03-24', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 35, rating: 4.8, reviewsCount: 11210, stock: 999, tier: 'high', short: 'Survival horror reborn — the definitive RE4 experience.', description: 'Six years have passed since the biological disaster in Raccoon City. Agent Leon S. Kennedy is sent to rescue the president’s kidnapped daughter and discovers a village swarming with a mysterious, murderous cult.', flags: { featured: true, trending: true, newRelease: true } },
  { title: 'Silent Hill 2', genre: 'Horror', categories: ['Horror'], developer: 'Bloober Team', publisher: 'Konami', releaseDate: '2024-10-08', platforms: 'PC,PlayStation', price: 69.99, discount: 10, rating: 4.6, reviewsCount: 4310, stock: 999, tier: 'high', short: 'Return to the fog-drenched nightmare of Silent Hill.', description: 'James Sunderland receives a letter from his deceased wife, drawing him to the eerie town of Silent Hill. There, a warped reflection of the town greets him — where psychological terror and disturbing creatures lurk in every shadow.', flags: { newRelease: true } },
  { title: 'Dead Space', genre: 'Horror', categories: ['Horror', 'Action'], developer: 'Motive Studio', publisher: 'Electronic Arts', releaseDate: '2023-01-27', platforms: 'PC,PlayStation,Xbox', price: 59.99, discount: 50, rating: 4.7, reviewsCount: 6730, stock: 999, tier: 'high', short: 'The sci-fi survival horror classic, terrifyingly rebuilt.', description: 'Isaac Clarke is an engineer on a mission to repair a vast mining ship, the USG Ishimura, only to discover a nightmarish scene: the crew slaughtered and infected by an alien scourge. Strategically dismember the Necromorphs to survive.', flags: { flashDeal: true } },
  { title: 'Phasmophobia', genre: 'Horror', categories: ['Horror', 'Multiplayer', 'Indie'], developer: 'Kinetic Games', publisher: 'Kinetic Games', releaseDate: '2020-09-18', platforms: 'PC', price: 13.99, discount: 0, rating: 4.6, reviewsCount: 15820, stock: 999, tier: 'low', short: 'Co-op psychological horror ghost hunting with friends.', description: 'Phasmophobia is a 4-player, online co-op, psychological horror. You and your team of paranormal investigators will enter haunted locations filled with paranormal activity and gather as much evidence as you can to identify the ghost.', flags: { trending: true } },

  // ---------------- Strategy ----------------
  { title: "Sid Meier's Civilization VI", genre: 'Strategy', categories: ['Strategy'], developer: 'Firaxis Games', publisher: '2K', releaseDate: '2016-10-21', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 59.99, discount: 75, rating: 4.6, reviewsCount: 9410, stock: 999, tier: 'low', short: 'Build an empire to stand the test of time.', description: 'Originally created by legendary game designer Sid Meier, Civilization is a turn-based strategy game in which you attempt to build an empire to stand the test of time. Explore a new land, research technology, conquer your enemies.', flags: { flashDeal: true, bestSeller: true } },
  { title: 'Age of Empires IV', genre: 'Strategy', categories: ['Strategy'], developer: 'Relic Entertainment', publisher: 'Xbox Game Studios', releaseDate: '2021-10-28', platforms: 'PC,Xbox', price: 39.99, discount: 40, rating: 4.5, reviewsCount: 4110, stock: 999, tier: 'mid', short: 'One of the most beloved real-time strategy games returns.', description: 'Age of Empires IV puts you at the center of epic historical battles that shaped the world. Featuring both familiar and innovative new ways to expand your empire in vast landscapes with stunning 4K visuals.', flags: { featured: true } },
  { title: 'StarCraft II', genre: 'Strategy', categories: ['Strategy', 'Multiplayer'], developer: 'Blizzard Entertainment', publisher: 'Blizzard Entertainment', releaseDate: '2010-07-27', platforms: 'PC', price: 14.99, discount: 0, rating: 4.7, reviewsCount: 12610, stock: 999, tier: 'low', short: 'The definitive sci-fi real-time strategy experience.', description: 'Wage war across the galaxy with three unique and powerful races. StarCraft II is a real-time strategy game that pits the Terrans, Zerg and Protoss against one another in epic battles across the Koprulu sector.', flags: { bestSeller: true } },

  // ---------------- Indie ----------------
  { title: 'Hollow Knight', genre: 'Indie', categories: ['Indie', 'Adventure'], developer: 'Team Cherry', publisher: 'Team Cherry', releaseDate: '2017-02-24', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 14.99, discount: 30, rating: 4.9, reviewsCount: 18210, stock: 999, tier: 'low', short: 'A hand-drawn action-adventure through a haunted kingdom.', description: 'Forge your own path in Hollow Knight! An epic action adventure through a vast ruined kingdom of insects and heroes. Explore twisting caverns, battle tainted creatures and befriend bizarre bugs in a classic, hand-drawn 2D style.', flags: { featured: true, bestSeller: true } },
  { title: 'Stardew Valley', genre: 'Indie', categories: ['Indie', 'RPG'], developer: 'ConcernedApe', publisher: 'ConcernedApe', releaseDate: '2016-02-26', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 14.99, discount: 20, rating: 4.9, reviewsCount: 22310, stock: 999, tier: 'low', short: 'Build the farm of your dreams in this beloved country escape.', description: 'You’ve inherited your grandfather’s old farm plot in Stardew Valley. Armed with hand-me-down tools and a few coins, you set out to begin your new life. Raise animals, grow crops, craft, and become part of the local community.', flags: { featured: true, trending: true, bestSeller: true } },
  { title: 'Hades', genre: 'Indie', categories: ['Indie', 'Action', 'RPG'], developer: 'Supergiant Games', publisher: 'Supergiant Games', releaseDate: '2020-09-17', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 24.99, discount: 40, rating: 4.9, reviewsCount: 16920, stock: 999, tier: 'mid', short: 'Defy the god of the dead in this rogue-like dungeon crawler.', description: 'Hades is a god-like rogue-like dungeon crawler that combines the best aspects of Supergiant’s critically acclaimed titles. Battle out of Hell wielding the powers of Olympus, growing stronger with every unique escape attempt.', flags: { trending: true, flashDeal: true } },
  { title: 'Celeste', genre: 'Indie', categories: ['Indie'], developer: 'Maddy Makes Games', publisher: 'Extremely OK Games', releaseDate: '2018-01-25', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 19.99, discount: 60, rating: 4.8, reviewsCount: 9710, stock: 999, tier: 'low', short: 'Help Madeline survive her journey to the top of Celeste Mountain.', description: 'Brave hundreds of hand-crafted challenges as you help Madeline survive her inner demons on her journey to the top of Celeste Mountain, in this super-tight platformer from the creators of TowerFall. A heartfelt story of self-discovery.', flags: { flashDeal: true } },

  // ---------------- Multiplayer ----------------
  { title: 'Counter-Strike 2', genre: 'Multiplayer', categories: ['Multiplayer', 'Action'], developer: 'Valve', publisher: 'Valve', releaseDate: '2023-09-27', platforms: 'PC', price: 0, discount: 0, rating: 4.4, reviewsCount: 45120, stock: 999, tier: 'mid', short: 'The largest technical leap in Counter-Strike history.', description: 'For over two decades, Counter-Strike has offered an elite competitive experience shaped by millions of players. Counter-Strike 2 is a free upgrade built on the Source 2 engine, featuring reworked maps and a revamped tick system.', flags: { trending: true, newRelease: true, bestSeller: true } },
  { title: 'Apex Legends', genre: 'Multiplayer', categories: ['Multiplayer', 'Action'], developer: 'Respawn Entertainment', publisher: 'Electronic Arts', releaseDate: '2019-02-04', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 0, discount: 0, rating: 4.3, reviewsCount: 38210, stock: 999, tier: 'mid', short: 'A free-to-play hero shooter battle royale.', description: 'Apex Legends is the award-winning, free-to-play Hero shooter where legendary competitors battle for glory, fame, and fortune on the fringes of the Frontier. Master an ever-growing roster of Legends and squad up to win.', flags: { trending: true } },
  { title: 'Overwatch 2', genre: 'Multiplayer', categories: ['Multiplayer', 'Action'], developer: 'Blizzard Entertainment', publisher: 'Blizzard Entertainment', releaseDate: '2022-10-04', platforms: 'PC,PlayStation,Xbox,Nintendo', price: 0, discount: 0, rating: 4.0, reviewsCount: 21010, stock: 999, tier: 'mid', short: 'Team-based action with a global roster of heroes.', description: 'Overwatch 2 is a free-to-play, team-based action game set in the optimistic future, where every match is the ultimate 5v5 battlefield brawl. Play as a diverse cast of heroes and unleash an array of extraordinary powers.', flags: {} },
  { title: 'VALORANT', genre: 'Multiplayer', categories: ['Multiplayer', 'Action'], developer: 'Riot Games', publisher: 'Riot Games', releaseDate: '2020-06-02', platforms: 'PC', price: 0, discount: 0, rating: 4.5, reviewsCount: 33020, stock: 999, tier: 'low', short: 'A 5v5 character-based tactical shooter.', description: 'VALORANT is a free-to-play 5v5 character-based tactical shooter. Blend your style and experience on a global, competitive stage. You have 13 rounds to attack and defend your side using sharp gunplay and tactical abilities.', flags: { trending: true, bestSeller: true } },
]

async function main() {
  console.log('🌱 Seeding Endgame Store...')

  // Clean slate (respect FK order)
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.review.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.wishlistItem.deleteMany()
  await prisma.favorite.deleteMany()
  await prisma.screenshot.deleteMany()
  await prisma.gameCategory.deleteMany()
  await prisma.game.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  // Categories
  const catMap: Record<string, string> = {}
  for (const c of CATEGORIES) {
    const created = await prisma.category.create({ data: c })
    catMap[c.name] = created.id
  }
  console.log(`  ✓ ${CATEGORIES.length} categories`)

  // Users
  const admin = await prisma.user.create({
    data: {
      name: 'Store Admin',
      email: 'admin@endgame.store',
      password: await bcrypt.hash('admin123', 12),
      role: 'ADMIN',
      avatar: 'https://placehold.co/128x128/e11d48/ffffff/png?text=A',
    },
  })
  const demo = await prisma.user.create({
    data: {
      name: 'Demo Player',
      email: 'demo@endgame.store',
      password: await bcrypt.hash('demo123', 12),
      role: 'USER',
      avatar: 'https://placehold.co/128x128/8b5cf6/ffffff/png?text=D',
    },
  })
  console.log('  ✓ admin@endgame.store / admin123  +  demo@endgame.store / demo123')

  // Games
  const createdGames: { id: string; title: string; price: number; discount: number }[] = []
  let idx = 0
  for (const g of GAMES) {
    const game = await prisma.game.create({
      data: {
        title: g.title,
        slug: slugify(g.title),
        description: g.description,
        shortDescription: g.short,
        coverImage: cover(g.title),
        trailerUrl: TRAILERS[idx % TRAILERS.length],
        developer: g.developer,
        publisher: g.publisher,
        releaseDate: new Date(g.releaseDate),
        genre: g.genre,
        platforms: g.platforms,
        price: g.price,
        discount: g.discount,
        rating: g.rating,
        reviewsCount: g.reviewsCount,
        stock: g.stock,
        isDigital: true,
        featured: g.flags?.featured ?? false,
        trending: g.flags?.trending ?? false,
        newRelease: g.flags?.newRelease ?? false,
        bestSeller: g.flags?.bestSeller ?? false,
        flashDeal: g.flags?.flashDeal ?? false,
        minRequirements: JSON.stringify(reqTier(g.tier)),
        recRequirements: JSON.stringify(reqTier(g.tier === 'low' ? 'mid' : 'high')),
        screenshots: {
          create: [1, 2, 3, 4].map((i) => ({ url: shot(g.title, i) })),
        },
        categories: {
          create: g.categories.map((name) => ({ category: { connect: { id: catMap[name] } } })),
        },
      },
    })
    createdGames.push({ id: game.id, title: game.title, price: g.price, discount: g.discount })
    idx++
  }
  console.log(`  ✓ ${GAMES.length} games with screenshots + categories`)

  // A few reviews from the demo user (keeps product pages populated)
  const reviewTargets = createdGames.slice(0, 6)
  for (const [i, t] of reviewTargets.entries()) {
    await prisma.review.create({
      data: {
        gameId: t.id,
        userId: demo.id,
        rating: 5 - (i % 2),
        comment:
          i % 2 === 0
            ? 'Absolutely incredible. Instantly one of my all-time favourites — worth every penny.'
            : 'Great game with a few rough edges, but the highs are unforgettable. Highly recommend.',
      },
    })
  }
  console.log(`  ✓ ${reviewTargets.length} sample reviews`)

  // Sample past orders for the demo user (so history + admin stats aren't empty)
  const priceAfter = (p: number, d: number) => Math.round(p * (1 - d / 100) * 100) / 100
  const orderSpecs = [
    { games: createdGames.slice(0, 2), status: 'COMPLETED', daysAgo: 18 },
    { games: createdGames.slice(8, 11), status: 'COMPLETED', daysAgo: 9 },
    { games: createdGames.slice(20, 22), status: 'PAID', daysAgo: 2 },
  ]
  for (const spec of orderSpecs) {
    const items = spec.games.map((g) => ({
      gameId: g.id,
      title: g.title,
      price: priceAfter(g.price, g.discount),
      quantity: 1,
    }))
    const total = Math.round(items.reduce((s, it) => s + it.price * it.quantity, 0) * 100) / 100
    await prisma.order.create({
      data: {
        userId: demo.id,
        total,
        status: spec.status,
        createdAt: new Date(Date.now() - spec.daysAgo * 24 * 60 * 60 * 1000),
        items: { create: items },
      },
    })
  }
  console.log(`  ✓ ${orderSpecs.length} sample orders`)

  console.log('\n✅ Seed complete!\n')
  console.log('   Admin:  admin@endgame.store / admin123')
  console.log('   Demo:   demo@endgame.store / demo123\n')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
