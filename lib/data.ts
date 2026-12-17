import { addDays, atTime, DAY, formatBudget, HOUR, MINUTE, nextWeekday, noonInDays } from "./format";
import type { Agent, DemoData, FollowUp, Lead, Listing, Message, Source, Status, Visit } from "./types";

/*
  All names and numbers here are invented. Phone numbers use a 000xxxx pattern so
  they read like Pakistani mobiles without pointing at a real subscriber.
*/

type Seed = {
  id: string;
  name: string;
  phone: string;
  property: string;
  area: string;
  budget: number;
  source: Source;
  status: Status;
  /** Milliseconds before "now" that the lead arrived. */
  ago: number;
  inquiry: string;
  /** Later chat, as [sender, delay after the inquiry, text]. */
  chat?: ["lead" | "agent", number, string][];
  notes?: string;
};

const SEEDS: Seed[] = [
  // Two fresh leads
  {
    id: "ali-raza",
    name: "Ali Raza",
    phone: "0300 0001234",
    property: "5 Marla house",
    area: "Bahria Town",
    budget: 165,
    source: "Zameen",
    status: "New",
    ago: 8 * MINUTE,
    inquiry: "Assalam o Alaikum, Bahria Town wala 5 Marla house abhi available hai? Final price kya hogi?",
  },
  {
    id: "ayesha-khan",
    name: "Ayesha Khan",
    phone: "0321 0002345",
    property: "10 Marla house",
    area: "DHA Phase 6",
    budget: 520,
    source: "WhatsApp",
    status: "New",
    ago: 26 * MINUTE,
    inquiry: "Hi, I saw your 10 Marla house in DHA Phase 6. Is the price negotiable? We want to move by March.",
  },
  // Four that have waited more than an hour
  {
    id: "usman-tariq",
    name: "Usman Tariq",
    phone: "0333 0003456",
    property: "1 Kanal house",
    area: "DHA Phase 5",
    budget: 950,
    source: "Zameen",
    status: "New",
    ago: 1 * HOUR + 22 * MINUTE,
    inquiry: "1 Kanal house DHA Phase 5 ki location bhej dein please. Basement hai is mein?",
  },
  {
    id: "fatima-malik",
    name: "Fatima Malik",
    phone: "0301 0004567",
    property: "Apartment",
    area: "Gulberg",
    budget: 210,
    source: "Facebook",
    status: "New",
    ago: 2 * HOUR + 5 * MINUTE,
    inquiry: "Is the Gulberg apartment furnished? Looking for 2 bedrooms with parking for my parents.",
  },
  {
    id: "bilal-ahmed",
    name: "Bilal Ahmed",
    phone: "0345 0005678",
    property: "10 Marla plot",
    area: "Lake City",
    budget: 185,
    source: "Website",
    status: "New",
    ago: 3 * HOUR + 10 * MINUTE,
    inquiry: "Lake City mein 10 Marla plot chahiye, possession wala. Kya corner plot mil sakta hai?",
  },
  {
    id: "sana-iqbal",
    name: "Sana Iqbal",
    phone: "0312 0006789",
    property: "5 Marla house",
    area: "Johar Town",
    budget: 140,
    source: "Facebook",
    status: "New",
    ago: 4 * HOUR + 40 * MINUTE,
    inquiry: "Johar Town 5 Marla house ke baare mein details chahiye. Bank financing ho sakti hai?",
  },
  // Contacted
  {
    id: "hamza-sheikh",
    name: "Hamza Sheikh",
    phone: "0322 0001357",
    property: "Commercial shop",
    area: "Gulberg",
    budget: 320,
    source: "Zameen",
    status: "Contacted",
    ago: 6 * HOUR,
    inquiry: "Ground floor shop in Gulberg, how much is the monthly rental if I buy it as an investment?",
    chat: [
      [
        "agent",
        18 * MINUTE,
        "Assalam o Alaikum Hamza sahib! Shop abhi 1.4 Lakh monthly rent par hai. Kya main lease ki copy bhej doon?",
      ],
      ["lead", 41 * MINUTE, "Ji bhej dein, partner ko dikhani hai."],
    ],
    notes: "Investor. Wants rental yield above 5%. Partner decides too.",
  },
  {
    id: "zainab-hussain",
    name: "Zainab Hussain",
    phone: "0334 0002468",
    property: "10 Marla house",
    area: "Model Town",
    budget: 410,
    source: "Website",
    status: "Contacted",
    ago: 1 * DAY + 2 * HOUR,
    inquiry: "We are a family of six looking in Model Town, close to the park. Is the 10 Marla house still for sale?",
    chat: [
      ["agent", 12 * MINUTE, "Yes, it is available. Park sirf 3 minute walk par hai. Kya main pictures bhej doon?"],
      ["lead", 50 * MINUTE, "Please do, and the floor plan if you have it."],
    ],
    notes: "Needs 5 bedrooms. School near Model Town is a must.",
  },
  {
    id: "omar-farooq",
    name: "Omar Farooq",
    phone: "0302 0003579",
    property: "5 Marla house",
    area: "Lake City",
    budget: 155,
    source: "WhatsApp",
    status: "Contacted",
    ago: 1 * DAY + 7 * HOUR,
    inquiry: "Lake City 5 Marla, double storey hai? Budget 1.5 Crore ke aas paas hai.",
    chat: [["agent", 25 * MINUTE, "Ji double storey hai, 4 bedrooms ke sath. Owner 1.55 par agree kar sakta hai."]],
  },
  {
    id: "maryam-siddiqui",
    name: "Maryam Siddiqui",
    phone: "0346 0004680",
    property: "Apartment",
    area: "Bahria Town",
    budget: 85,
    source: "Facebook",
    status: "Contacted",
    ago: 2 * DAY + 3 * HOUR,
    inquiry: "Bahria Town apartment 85 Lakh mein mil jayega? First home hai hamara.",
    chat: [
      ["agent", 9 * MINUTE, "Bilkul, 2 options hain is budget mein. Dono ki details bhej raha hoon."],
      ["lead", 2 * HOUR, "Shukriya, second wala pasand aaya."],
    ],
    notes: "First-time buyer. Explain transfer fee and taxes clearly.",
  },
  {
    id: "kashif-mehmood",
    name: "Kashif Mehmood",
    phone: "0313 0005791",
    property: "10 Marla plot",
    area: "DHA Phase 8",
    budget: 290,
    source: "Zameen",
    status: "Contacted",
    ago: 3 * DAY,
    inquiry: "DHA Phase 8 plot file hai ya possession? Kindly share the block.",
    chat: [["agent", 34 * MINUTE, "Possession plot hai, Block Z ke qareeb. Map aap ko bhej raha hoon."]],
  },
  // Visit booked
  {
    id: "hira-nadeem",
    name: "Hira Nadeem",
    phone: "0323 0006802",
    property: "1 Kanal house",
    area: "DHA Phase 6",
    budget: 1150,
    source: "WhatsApp",
    status: "Visit booked",
    ago: 2 * DAY + 5 * HOUR,
    inquiry: "Please share 1 Kanal options in DHA Phase 6 with a basement and servant quarter.",
    chat: [
      ["agent", 7 * MINUTE, "Do options hain Hira sahiba. Kya aap is weekend property visit karna chahenge?"],
      ["lead", 1 * HOUR, "Saturday 4 pm theek rahega."],
      ["agent", 1 * HOUR + 6 * MINUTE, "Done, Saturday 4 pm. Location bhej di hai."],
    ],
    notes: "Cash buyer. Show the corner house first.",
  },
  {
    id: "imran-butt",
    name: "Imran Butt",
    phone: "0335 0007913",
    property: "Commercial shop",
    area: "Johar Town",
    budget: 275,
    source: "Zameen",
    status: "Visit booked",
    ago: 4 * DAY,
    inquiry: "Johar Town main boulevard par shop chahiye pharmacy ke liye, 2 se 3 Crore tak.",
    chat: [
      ["agent", 15 * MINUTE, "Main boulevard par 2 shops hain. Visit kab karna chahenge?"],
      ["lead", 3 * HOUR, "Kal shaam ko aa sakta hoon."],
    ],
  },
  {
    id: "nida-aslam",
    name: "Nida Aslam",
    phone: "0303 0008024",
    property: "5 Marla house",
    area: "DHA Phase 5",
    budget: 330,
    source: "Website",
    status: "Visit booked",
    ago: 5 * DAY,
    inquiry: "Is the 5 Marla house in DHA Phase 5 brand new? Can we visit with an architect?",
    chat: [
      ["agent", 22 * MINUTE, "Yes, brand new. Architect ke sath visit bilkul ho sakta hai."],
      ["lead", 5 * HOUR, "Great, please book us for the weekend."],
    ],
  },
  {
    id: "saad-qureshi",
    name: "Saad Qureshi",
    phone: "0347 0009135",
    property: "10 Marla house",
    area: "Bahria Town",
    budget: 345,
    source: "Facebook",
    status: "Visit booked",
    ago: 6 * DAY,
    inquiry: "Overseas hoon, brother visit karega. Bahria Town 10 Marla house Sector C mein hai?",
    chat: [
      ["agent", 40 * MINUTE, "Ji Sector C mein hai. Brother ka number share kar dein, main visit arrange kar deta hoon."],
      ["lead", 8 * HOUR, "Theek hai, unhein bata diya hai."],
    ],
    notes: "Based in Dubai. Send a video walkthrough after the visit.",
  },
  // Deal closed
  {
    id: "rabia-anwar",
    name: "Rabia Anwar",
    phone: "0314 0001246",
    property: "Apartment",
    area: "Gulberg",
    budget: 240,
    source: "Zameen",
    status: "Deal closed",
    ago: 16 * DAY,
    inquiry: "Gulberg apartment with lift and backup power, up to 2.5 Crore please.",
    chat: [
      ["agent", 10 * MINUTE, "Perfect match hai hamare paas, 8th floor with lift and generator."],
      ["lead", 2 * DAY, "Visit acha raha. Token amount kitna hoga?"],
      ["agent", 2 * DAY + 20 * MINUTE, "10 Lakh token. Agreement tayyar karwa deta hoon."],
    ],
    notes: "Transfer complete. Ask for a referral next month.",
  },
  {
    id: "faisal-javed",
    name: "Faisal Javed",
    phone: "0324 0002357",
    property: "10 Marla plot",
    area: "Lake City",
    budget: 170,
    source: "WhatsApp",
    status: "Deal closed",
    ago: 21 * DAY,
    inquiry: "Lake City 10 Marla plot, cash payment, jaldi deal karni hai.",
    chat: [
      ["agent", 5 * MINUTE, "Owner Lahore mein hai, aaj hi meeting ho sakti hai."],
      ["lead", 1 * DAY, "Deal final karte hain."],
    ],
  },
  {
    id: "mehwish-akram",
    name: "Mehwish Akram",
    phone: "0336 0003468",
    property: "1 Kanal house",
    area: "Model Town",
    budget: 875,
    source: "Website",
    status: "Deal closed",
    ago: 28 * DAY,
    inquiry: "Looking for an older 1 Kanal house in Model Town that we can renovate.",
    chat: [
      ["agent", 30 * MINUTE, "Block F mein ek house hai, structure bohat solid hai. Visit karna chahenge?"],
      ["lead", 3 * DAY, "We love it. Please speak to the owner about 8.75."],
    ],
  },
  // Lost
  {
    id: "tahir-mahmood",
    name: "Tahir Mahmood",
    phone: "0304 0004579",
    property: "10 Marla house",
    area: "Johar Town",
    budget: 260,
    source: "Facebook",
    status: "Lost",
    ago: 9 * DAY,
    inquiry: "Johar Town 10 Marla under 2.6 Crore, near Expo Centre.",
    chat: [
      ["agent", 1 * HOUR + 30 * MINUTE, "Is budget mein 2 options hain, details bhej doon?"],
      ["lead", 1 * DAY, "Maazrat, hum ne doosri jagah deal kar li."],
    ],
    notes: "Bought through another agent. Reply took 90 minutes.",
  },
  {
    id: "komal-rashid",
    name: "Komal Rashid",
    phone: "0348 0005680",
    property: "Commercial shop",
    area: "DHA Phase 8",
    budget: 480,
    source: "Zameen",
    status: "Lost",
    ago: 12 * DAY,
    inquiry: "Shop in DHA Phase 8 commercial broadway, what is the demand?",
    chat: [
      ["agent", 20 * MINUTE, "Demand 4.8 Crore hai, thori gunjaish hai."],
      ["lead", 2 * DAY, "Budget se bahar hai, shukriya."],
    ],
  },
];

/** [lead, days from today, note, done] */
const FOLLOW_UP_SEEDS: [string, number, string, boolean?][] = [
  ["omar-farooq", -3, "Share the owner's final price"],
  ["kashif-mehmood", -2, "Send the plot map and block number"],
  ["imran-butt", -1, "Confirm the shop visit time"],
  ["hamza-sheikh", 0, "Send the lease copy to his partner"],
  ["zainab-hussain", 0, "Send the floor plan and pictures"],
  ["hira-nadeem", 0, "Confirm Saturday 4 pm with the owner"],
  ["maryam-siddiqui", 0, "Call about the second apartment"],
  ["nida-aslam", 1, "Arrange keys for the architect visit"],
  ["saad-qureshi", 3, "Send a video walkthrough to Dubai"],
  ["rabia-anwar", 7, "Ask for a referral"],
  ["faisal-javed", -1, "Hand over the transfer papers", true],
];

/** Who looks after each sample lead. */
const ASSIGNED: Record<string, Agent> = {
  "ali-raza": "Haris",
  "ayesha-khan": "Ayesha",
  "usman-tariq": "Haris",
  "fatima-malik": "Ayesha",
  "bilal-ahmed": "Bilal",
  "sana-iqbal": "Usman",
  "hamza-sheikh": "Haris",
  "zainab-hussain": "Ayesha",
  "omar-farooq": "Usman",
  "maryam-siddiqui": "Ayesha",
  "kashif-mehmood": "Bilal",
  "hira-nadeem": "Haris",
  "imran-butt": "Usman",
  "nida-aslam": "Bilal",
  "saad-qureshi": "Usman",
  "rabia-anwar": "Haris",
  "faisal-javed": "Haris",
  "mehwish-akram": "Ayesha",
  "tahir-mahmood": "Usman",
  "komal-rashid": "Haris",
};

export const agentFor = (leadId: string): Agent => ASSIGNED[leadId] ?? "Haris";

/** Dates follow what each client says in the chat. */
export function createVisits(now: number): Visit[] {
  const visit = (leadId: string, at: number, address: string): Visit => ({
    id: `visit-${leadId}`,
    leadId,
    at,
    address,
    remind: true,
  });
  return [
    visit("imran-butt", atTime(now, 17, 30), "Shop 6, Main Boulevard, Johar Town"),
    visit("saad-qureshi", atTime(addDays(now, 1), 12), "House 118, Sector C, Bahria Town"),
    visit("hira-nadeem", atTime(nextWeekday(now, 6), 16), "House 41, Street 9, DHA Phase 6"),
    visit("nida-aslam", atTime(nextWeekday(now, 0), 11, 30), "House 7, Street 3, DHA Phase 5"),
    visit("rabia-anwar", atTime(addDays(now, -14), 15), "Flat 802, Gulberg III"),
    visit("faisal-javed", atTime(addDays(now, -20), 13), "Plot 233, Block M, Lake City"),
    visit("mehwish-akram", atTime(addDays(now, -26), 11), "House 52, Block F, Model Town"),
  ];
}

export const LISTINGS: Listing[] = [
  {
    id: "dha6-10m",
    property: "10 Marla house",
    area: "DHA Phase 6",
    price: 300,
    size: "10 Marla",
    detail: "4 bedrooms, basement",
    photo: { id: "1706808849802-8f876ade0d1f", alt: "Two-storey modern house with stone walls and a garden", by: "Salman Saqib" },
  },
  {
    id: "dha5-1k",
    property: "1 Kanal house",
    area: "DHA Phase 5",
    price: 900,
    size: "1 Kanal",
    detail: "6 bedrooms, corner",
    photo: { id: "1706808849780-7a04fbac83ef", alt: "Large modern house with a lawn and a pool", by: "Salman Saqib" },
  },
  {
    id: "bahria-5m",
    property: "5 Marla house",
    area: "Bahria Town",
    price: 160,
    size: "5 Marla",
    detail: "3 bedrooms, brand new",
    photo: { id: "1756706718604-ef4af3970e33", alt: "Compact two-storey house with wooden screens", by: "Poojan Thanekar" },
  },
  {
    id: "gulberg-apt",
    property: "Apartment",
    area: "Gulberg",
    price: 215,
    size: "1,150 sq ft",
    detail: "2 bedrooms, parking",
    photo: { id: "1612637968894-660373e23b03", alt: "Modern apartment blocks with balconies", by: "Isaac Quesada" },
  },
  {
    id: "lake-10m",
    property: "10 Marla plot",
    area: "Lake City",
    price: 165,
    size: "10 Marla",
    detail: "Possession, near park",
    photo: { id: "1586803555480-d98e84e39cf2", alt: "Open green land with apartment towers behind it", by: "Ali Köse" },
  },
  {
    id: "johar-shop",
    property: "Commercial shop",
    area: "Johar Town",
    price: 260,
    size: "420 sq ft",
    detail: "Ground floor, main road",
    photo: { id: "1741951677463-464d43b13622", alt: "Corner building with shops on the ground floor", by: "Zoshua Colah" },
  },
];

/** The DHA phases count as one area, because clients usually look across them. */
const district = (area: string) => (area.startsWith("DHA") ? "DHA" : area);

/** Open leads in the same area who can afford it. Same property type comes first. */
export function matchLeads(listing: Listing, leads: Lead[]): Lead[] {
  return leads
    .filter(
      (l) =>
        l.status !== "Deal closed" &&
        l.status !== "Lost" &&
        district(l.area) === district(listing.area) &&
        l.budget >= listing.price * 0.9 &&
        l.budget <= listing.price * 1.75,
    )
    .sort(
      (a, b) =>
        Number(b.property === listing.property) - Number(a.property === listing.property) ||
        Math.abs(a.budget - listing.price) - Math.abs(b.budget - listing.price),
    );
}

/** Marks the chat message a listing creates, so the app knows who already got it. */
export const listingMessageId = (listing: Listing, lead: Lead) => `listing-${listing.id}-${lead.id}`;
export const hasListing = (listing: Listing, lead: Lead) => lead.messages.some((m) => m.id === listingMessageId(listing, lead));

export function listingText(listing: Listing, lead: Lead): string {
  return `Assalam o Alaikum ${lead.name.split(" ")[0]}! Aap ke liye nayi property: ${listing.property} in ${listing.area}, ${formatBudget(listing.price)}. ${listing.detail}. Kya aap visit karna chahenge?`;
}

export function autoReplyText(name: string): string {
  return `Assalam o Alaikum ${name.split(" ")[0]}! Digital_Era se raabta karne ka shukriya. Aap ki inquiry mil gayi hai, hamara agent jald aap se baat karega.`;
}

function toLead(seed: Seed, now: number): Lead {
  const receivedAt = now - seed.ago;
  const messages: Message[] = [
    { id: `${seed.id}-0`, from: "lead", text: seed.inquiry, at: receivedAt },
    { id: `${seed.id}-1`, from: "auto", text: autoReplyText(seed.name), at: receivedAt + 2000 },
    ...(seed.chat ?? []).map(([from, delay, text], i) => ({
      id: `${seed.id}-${i + 2}`,
      from,
      text,
      at: receivedAt + delay,
    })),
  ];
  let statusChangedAt = messages[messages.length - 1].at;
  if (seed.status === "Deal closed") {
    // Keep sample deals inside the current month, even early in the month.
    const d = new Date(now);
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    statusChangedAt = Math.max(monthStart, statusChangedAt + 3 * DAY);
  }
  return {
    id: seed.id,
    name: seed.name,
    phone: seed.phone,
    property: seed.property,
    area: seed.area,
    budget: seed.budget,
    source: seed.source,
    status: seed.status,
    assignedTo: agentFor(seed.id),
    receivedAt,
    statusChangedAt,
    messages,
    notes: seed.notes ?? "",
  };
}

export const SEED_LEAD_IDS = SEEDS.map((s) => s.id);

/** Builds the demo set with every time relative to `now`. */
export function createDemoData(now: number): DemoData {
  const followUps: FollowUp[] = FOLLOW_UP_SEEDS.map(([leadId, days, note, done]) => ({
    id: `fu-${leadId}`,
    leadId,
    dueAt: noonInDays(now, days),
    note,
    doneAt: done ? now - 20 * HOUR : null,
  }));
  return { leads: SEEDS.map((s) => toLead(s, now)), followUps, visits: createVisits(now) };
}

const NEW_NAMES = [
  "Danish Akhtar",
  "Mahnoor Shah",
  "Waleed Aziz",
  "Iqra Yousaf",
  "Shahzad Gondal",
  "Amna Riaz",
  "Taimoor Bhatti",
  "Sidra Javaid",
  "Junaid Chaudhry",
  "Hafsa Latif",
  "Arslan Mirza",
  "Laiba Saeed",
];
const NEW_PROPERTIES: { property: string; budgets: number[]; ask: string }[] = [
  { property: "5 Marla house", budgets: [135, 150, 175], ask: "Kitne bedrooms hain aur final price kya hogi?" },
  { property: "10 Marla house", budgets: [280, 325, 450], ask: "Is it still available? Visit karna hai." },
  { property: "1 Kanal house", budgets: [800, 925, 1200], ask: "Please share pictures and the exact location." },
  { property: "10 Marla plot", budgets: [160, 195, 285], ask: "Possession mil chuki hai? Corner plot chahiye." },
  { property: "Apartment", budgets: [75, 95, 220], ask: "Furnished hai? Parking bhi chahiye." },
  { property: "Commercial shop", budgets: [240, 310, 460], ask: "Monthly rent kitna aata hai?" },
];
/** Every area the agency covers, in the order the map draws them. */
export const AREAS = [
  "DHA Phase 5",
  "DHA Phase 6",
  "DHA Phase 8",
  "Bahria Town",
  "Johar Town",
  "Gulberg",
  "Model Town",
  "Lake City",
];
const NEW_SOURCES: Source[] = ["Zameen", "Facebook", "WhatsApp", "Website"];

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export function createRandomLead(now: number, takenNames: string[], assignedTo: Agent): Lead {
  const free = NEW_NAMES.filter((n) => !takenNames.includes(n));
  const name = pick(free.length > 0 ? free : NEW_NAMES);
  const { property, budgets, ask } = pick(NEW_PROPERTIES);
  const area = pick(AREAS);
  const id = `${name.toLowerCase().replace(/\s+/g, "-")}-${now.toString(36)}`;
  const digits = String(1000 + Math.floor(Math.random() * 9000));
  return {
    id,
    name,
    phone: `${pick(["0300", "0321", "0333", "0345"])} 000${digits}`,
    property,
    area,
    budget: pick(budgets),
    source: pick(NEW_SOURCES),
    status: "New",
    assignedTo,
    receivedAt: now,
    statusChangedAt: now,
    messages: [
      {
        id: `${id}-0`,
        from: "lead",
        text: `Assalam o Alaikum, ${area} mein ${property} ke baare mein poochna tha. ${ask}`,
        at: now,
      },
    ],
    notes: "",
  };
}

export const REPLY_TEMPLATES: { id: string; label: string; text: (lead: Lead) => string }[] = [
  {
    id: "intro",
    label: "Introduce and offer details",
    text: (l) =>
      `Assalam o Alaikum! Thank you for your interest in ${l.property} in ${l.area}. Kya main aap ko details bhej doon?`,
  },
  { id: "visit", label: "Invite for a weekend visit", text: () => "Kya aap is weekend property visit karna chahenge?" },
  {
    id: "details",
    label: "Send details and pictures",
    text: () => "Ye rahi property ki details aur pictures. Koi sawal ho to zaroor batayein.",
  },
];
