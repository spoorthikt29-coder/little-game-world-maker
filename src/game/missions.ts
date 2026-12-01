export type FocusKey = "overview" | "supermarket" | "river" | "recycling" | "houses";

export interface Target { id: string; label: string; emoji: string; hint: string }
export interface Item { id: string; name: string; emoji: string; tag: string; target: string; good: string; hint: string }
export interface Fixture { id: string; name: string; emoji: string; fixedEmoji: string; status: string; fixedStatus: string; tool: string | null; good: string; hint: string }

interface Base { id: number; title: string; location: string; objective: string; intro: string; focus: FocusKey; reward: string }
export interface SortMission extends Base { kind: "sort"; targets: Target[]; items: Item[] }
export interface FixMission extends Base { kind: "fix"; tools: Target[]; fixtures: Fixture[] }
export type Mission = SortMission | FixMission;

export const MISSIONS: Mission[] = [
  {
    id: 1, kind: "sort", title: "Fridge Rescue", location: "Supermarket", focus: "supermarket",
    objective: "Read each food label and sort it: Consume First, Store Properly, or Compost.",
    intro: "Our supermarket throws away mountains of food! Read the labels and help me rescue it.",
    reward: "Trees grow and a new park opens!",
    targets: [
      { id: "consume", label: "Consume First", emoji: "🍽️", hint: "Expires very soon" },
      { id: "store", label: "Store Properly", emoji: "🧊", hint: "Still fresh, keep it right" },
      { id: "compost", label: "Compost", emoji: "🌱", hint: "Spoiled or scraps" },
    ],
    items: [
      { id: "milk", name: "Milk", emoji: "🥛", tag: "Use by: TODAY", target: "consume", good: "Yes! Milk expiring today should be used first.", hint: "Look at the date – it expires today, so drink it first!" },
      { id: "banana", name: "Moldy banana", emoji: "🍌", tag: "Black & moldy", target: "compost", good: "Correct, spoiled food feeds the compost.", hint: "Moldy food isn't safe to eat – it belongs in the compost." },
      { id: "cheese", name: "Cheese", emoji: "🧀", tag: "Best before: 3 weeks · Keep refrigerated", target: "store", good: "Perfect, into the fridge it goes!", hint: "It's fresh for weeks – just store it in the fridge." },
      { id: "bread", name: "Bread", emoji: "🍞", tag: "Best before: tomorrow", target: "consume", good: "Great, eat the bread before tomorrow!", hint: "Tomorrow is soon – this should be eaten first." },
      { id: "peels", name: "Veggie peels", emoji: "🥕", tag: "Kitchen scraps", target: "compost", good: "Peels make great compost!", hint: "Scraps can't be stored or eaten – compost them." },
      { id: "fish", name: "Frozen fish", emoji: "🐟", tag: "Keep frozen · 6 months", target: "store", good: "Right, keep it in the freezer!", hint: "Six months of shelf life – store it frozen." },
      { id: "yogurt", name: "Yogurt", emoji: "🍶", tag: "Use by: in 1 day", target: "consume", good: "Yum, eat that yogurt first!", hint: "One day left – consume it first." },
      { id: "apple", name: "Rotten apple", emoji: "🍎", tag: "Brown & mushy", target: "compost", good: "Into the compost, nicely done!", hint: "A mushy rotten apple goes to compost." },
    ],
  },
  {
    id: 2, kind: "sort", title: "Plastic Panic", location: "Street & River", focus: "river",
    objective: "Drag each piece of litter into the right bin: Plastic, Paper, Metal or General.",
    intro: "Litter everywhere, and it's flowing into our river! Let's sort it into the right bins.",
    reward: "Streets get clean and the river turns blue!",
    targets: [
      { id: "plastic", label: "Plastic", emoji: "🟡", hint: "Bottles, bags, tubs" },
      { id: "paper", label: "Paper", emoji: "🔵", hint: "Paper & cardboard" },
      { id: "metal", label: "Metal", emoji: "⚪", hint: "Cans & foil" },
      { id: "general", label: "General", emoji: "⚫", hint: "Can't be recycled" },
    ],
    items: [
      { id: "bottle", name: "Plastic bottle", emoji: "🧴", tag: "PET bottle", target: "plastic", good: "Plastic bottle saved from the river!", hint: "Bottles like this are plastic." },
      { id: "news", name: "Newspaper", emoji: "📰", tag: "Old news", target: "paper", good: "Paper to paper, excellent!", hint: "Newspapers go in the paper bin." },
      { id: "can", name: "Soda can", emoji: "🥫", tag: "Aluminium", target: "metal", good: "Cans can be recycled forever!", hint: "Aluminium cans are metal." },
      { id: "chips", name: "Chip packet", emoji: "🍿", tag: "Mixed foil-plastic", target: "general", good: "Right, mixed packets go to general waste.", hint: "Mixed-material packets can't be recycled – general waste." },
      { id: "box", name: "Cardboard box", emoji: "📦", tag: "Flattened box", target: "paper", good: "Cardboard is paper – well done!", hint: "Cardboard belongs with paper." },
      { id: "bag", name: "Plastic bag", emoji: "🛍️", tag: "Shopping bag", target: "plastic", good: "Got that bag out of the river!", hint: "That's a plastic bag." },
      { id: "foil", name: "Clean foil tray", emoji: "🥧", tag: "Aluminium foil", target: "metal", good: "Clean foil is metal – correct!", hint: "Clean foil is aluminium metal." },
      { id: "nappy", name: "Used tissue", emoji: "🧻", tag: "Dirty tissue", target: "general", good: "Yes, dirty tissues go to general waste.", hint: "Dirty tissues can't be recycled – general waste." },
    ],
  },
  {
    id: 3, kind: "sort", title: "Waste Warriors", location: "Recycling Centre", focus: "recycling",
    objective: "Send each object to Composting, Recycling, or the Reuse Station.",
    intro: "The recycling centre is ready to roar back to life. Feed the right machines!",
    reward: "The recycling centre powers up and smoke clears!",
    targets: [
      { id: "compost", label: "Composting", emoji: "🌿", hint: "Organic waste" },
      { id: "recycle", label: "Recycling", emoji: "♻️", hint: "Recyclable materials" },
      { id: "reuse", label: "Reuse Station", emoji: "🔁", hint: "Still useful objects" },
    ],
    items: [
      { id: "leaves", name: "Garden leaves", emoji: "🍂", tag: "Organic", target: "compost", good: "Leaves turn into rich soil!", hint: "Leaves are organic – compost them." },
      { id: "jar", name: "Glass jar", emoji: "🫙", tag: "Empty & clean", target: "recycle", good: "Glass is endlessly recyclable!", hint: "A broken-down jar is recyclable glass." },
      { id: "bike", name: "Old bicycle", emoji: "🚲", tag: "Works fine, too small", target: "reuse", good: "Someone else can ride it – reuse!", hint: "It still works! Give it to someone – reuse." },
      { id: "coffee", name: "Coffee grounds", emoji: "☕", tag: "Organic", target: "compost", good: "Coffee grounds love compost!", hint: "Grounds are organic – compost." },
      { id: "shirt", name: "Good T-shirt", emoji: "👕", tag: "No holes, outgrown", target: "reuse", good: "Donate it – reuse is best!", hint: "It's still wearable – send it to reuse." },
      { id: "tin", name: "Tin can", emoji: "🥫", tag: "Rinsed", target: "recycle", good: "Tin melts into new metal!", hint: "Rinsed tins are recyclable." },
      { id: "egg", name: "Eggshells", emoji: "🥚", tag: "Organic", target: "compost", good: "Eggshells add calcium to compost!", hint: "Eggshells are organic – compost." },
      { id: "books", name: "Old books", emoji: "📚", tag: "Good condition", target: "reuse", good: "Books for the library – reuse!", hint: "Books in good condition should be reused." },
      { id: "paper", name: "Scrap paper", emoji: "📄", tag: "Printed both sides", target: "recycle", good: "Paper recycled into new paper!", hint: "Used-up paper goes to recycling." },
    ],
  },
  {
    id: 4, kind: "fix", title: "Resource Rescue", location: "Houses & Town Hall", focus: "houses",
    objective: "Pick a tool and use it on what's wasting water or energy. Leave things that are in use alone!",
    intro: "Our homes are wasting water and power. Grab a tool and fix only what's wasteful!",
    reward: "Solar panels go up and houses brighten!",
    tools: [
      { id: "wrench", label: "Wrench", emoji: "🔧", hint: "Fix leaks" },
      { id: "switch", label: "Switch Off", emoji: "💡", hint: "Turn off waste" },
      { id: "saver", label: "Water Saver", emoji: "🚿", hint: "Install saving kit" },
    ],
    fixtures: [
      { id: "tap1", name: "Kitchen tap", emoji: "🚰", fixedEmoji: "✅", status: "Drip… drip… leaking!", fixedStatus: "Leak fixed", tool: "wrench", good: "No more drips! That saves 20 litres a day.", hint: "A leaking tap needs the wrench." },
      { id: "light1", name: "Empty office light", emoji: "💡", fixedEmoji: "🌙", status: "On – nobody here", fixedStatus: "Switched off", tool: "switch", good: "Lights out in empty rooms – great!", hint: "The room is empty – switch the light off." },
      { id: "shower", name: "Old shower", emoji: "🚿", fixedEmoji: "💧", status: "15 litres/minute", fixedStatus: "Low-flow head fitted", tool: "saver", good: "Low-flow shower halves the water use!", hint: "Showers need a water saver kit." },
      { id: "reading", name: "Library reading lamp", emoji: "📖", fixedEmoji: "📖", status: "On – 12 people reading", fixedStatus: "", tool: null, good: "", hint: "People are reading there! Leave lights that are needed." },
      { id: "tap2", name: "Town hall tap", emoji: "🚰", fixedEmoji: "✅", status: "Leaking!", fixedStatus: "Leak fixed", tool: "wrench", good: "Town hall tap sealed!", hint: "That tap is leaking – use the wrench." },
      { id: "garden", name: "Garden hose", emoji: "🌻", fixedEmoji: "🛢️", status: "Watering at noon", fixedStatus: "Rain barrel installed", tool: "saver", good: "A rain barrel waters the garden for free!", hint: "Gardens benefit from a water saver – a rain barrel." },
      { id: "tv", name: "TV on standby", emoji: "📺", fixedEmoji: "🔌", status: "Standby all night", fixedStatus: "Unplugged", tool: "switch", good: "Standby power wasted no more!", hint: "Standby still uses power – switch it off." },
      { id: "fridge", name: "Fridge", emoji: "🧊", fixedEmoji: "🧊", status: "Running – full of food", fixedStatus: "", tool: null, good: "", hint: "The fridge keeps our food fresh – leave it on!" },
      { id: "toilet", name: "Old toilet", emoji: "🚽", fixedEmoji: "💧", status: "9 litres per flush", fixedStatus: "Dual-flush fitted", tool: "saver", good: "Dual flush saves thousands of litres!", hint: "Toilets need the water saver kit." },
    ],
  },
];

export function taskCount(m: Mission): number {
  return m.kind === "sort" ? m.items.length : m.fixtures.filter((f) => f.tool !== null).length;
}
