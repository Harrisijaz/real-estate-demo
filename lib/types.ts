export const SOURCES = ["Zameen", "Facebook", "WhatsApp", "Website"] as const;
export type Source = (typeof SOURCES)[number];

export const STATUSES = ["New", "Contacted", "Visit booked", "Deal closed", "Lost"] as const;
export type Status = (typeof STATUSES)[number];

/** The demo team. Haris is the owner and the signed-in user. */
export const AGENTS = ["Haris", "Usman", "Ayesha", "Bilal"] as const;
export type Agent = (typeof AGENTS)[number];
export const ME: Agent = "Haris";

export type Message = {
  id: string;
  from: "lead" | "auto" | "agent";
  text: string;
  at: number;
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  property: string;
  area: string;
  /** Budget in lakh (100 lakh = 1 crore). */
  budget: number;
  source: Source;
  status: Status;
  assignedTo: Agent;
  receivedAt: number;
  statusChangedAt: number;
  messages: Message[];
  notes: string;
};

export type FollowUp = {
  id: string;
  leadId: string;
  dueAt: number;
  note: string;
  doneAt: number | null;
};

export type Visit = {
  id: string;
  leadId: string;
  at: number;
  address: string;
  /** Send a reminder one day before. Demo only. */
  remind: boolean;
};

export type Listing = {
  id: string;
  property: string;
  area: string;
  /** Price in lakh. */
  price: number;
  size: string;
  detail: string;
  /** Example photo on Unsplash: its image id, what it shows and who took it. */
  photo: { id: string; alt: string; by: string };
};

export type DemoData = { leads: Lead[]; followUps: FollowUp[]; visits: Visit[] };
