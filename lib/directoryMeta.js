// Client-safe constants for the vet / shop directories.
export const SPECIALTIES = [
  "General practice", "Vaccination", "Surgery", "Dental", "Dermatology",
  "Emergency & critical care", "Exotic pets & birds", "Cardiology", "Orthopedics", "Nutrition",
];
export const WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_LABEL = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
export const MATCH_TYPES = { breeding: "Breeding", playdate: "Playdate", both: "Breeding & playdate" };

export const price = (n) => `Rs ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(n || 0)}`;

/** wa.me link from a stored number (digits only). */
export const waLink = (n, text = "") => (n ? `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "");
