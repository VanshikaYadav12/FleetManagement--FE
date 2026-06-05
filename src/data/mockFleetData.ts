import type { FleetRecord } from "@/components/table/AdvancedAgGrid/types";

// ─── Seed data ────────────────────────────────────────────────────────────────

const MAKES = [
  "Toyota", "Ford", "Honda", "Chevrolet", "BMW",
  "Mercedes", "Audi", "Volkswagen", "Nissan", "Hyundai",
];

const MODELS: Record<string, string[]> = {
  Toyota:     ["Camry", "Corolla", "Hilux", "Land Cruiser", "Prius"],
  Ford:       ["F-150", "Explorer", "Transit", "Focus", "Ranger"],
  Honda:      ["Civic", "Accord", "CR-V", "HR-V", "Pilot"],
  Chevrolet:  ["Silverado", "Equinox", "Malibu", "Traverse", "Colorado"],
  BMW:        ["3 Series", "5 Series", "X3", "X5", "M3"],
  Mercedes:   ["C-Class", "E-Class", "GLC", "GLE", "A-Class"],
  Audi:       ["A4", "A6", "Q5", "Q7", "A3"],
  Volkswagen: ["Golf", "Passat", "Tiguan", "Polo", "Touareg"],
  Nissan:     ["Altima", "Rogue", "Sentra", "Pathfinder", "Frontier"],
  Hyundai:    ["Elantra", "Sonata", "Tucson", "Santa Fe", "Kona"],
};

const SERVICE_TYPES = [
  "Oil Change", "Brake Service", "Tire Rotation", "Engine Diagnostics",
  "Transmission Service", "AC Service", "Battery Check",
  "Wheel Alignment", "Coolant Flush", "Air Filter Replacement",
];

const STATUSES: FleetRecord["status"][] = [
  "completed", "in-progress", "scheduled", "cancelled",
];

const LOCATIONS = [
  "New York", "Los Angeles", "Chicago", "Houston", "Phoenix",
  "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose",
];

const FIRST_NAMES = [
  "James", "Mary", "John", "Patricia", "Robert", "Jennifer",
  "Michael", "Linda", "William", "Barbara", "David", "Susan",
  "Richard", "Jessica", "Joseph", "Sarah", "Thomas", "Karen",
  "Charles", "Lisa", "Daniel", "Nancy", "Matthew", "Betty",
  "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia",
  "Miller", "Davis", "Martinez", "Anderson", "Taylor", "Thomas",
  "Moore", "Jackson", "Martin", "Lee", "Thompson", "White",
  "Harris", "Clark", "Lewis", "Robinson", "Walker", "Hall",
  "Allen", "Young", "Hernandez", "King", "Wright", "Lopez",
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randDate(start: Date, end: Date): string {
  const ts = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return new Date(ts).toISOString().split("T")[0];
}

// ─── Generated dataset (200 records) ─────────────────────────────────────────

export const mockFleetData: FleetRecord[] = Array.from({ length: 200 }, (_, i) => {
  const make = pick(MAKES);
  const serviceDate    = randDate(new Date("2023-01-01"), new Date("2024-12-31"));
  const nextServiceDate = randDate(new Date("2025-01-01"), new Date("2026-12-31"));

  return {
    id:              `REC-${String(i + 1).padStart(4, "0")}`,
    vehicleId:       `VH-${randInt(1000, 9999)}`,
    make,
    model:           pick(MODELS[make]),
    year:            randInt(2015, 2024),
    driverName:      `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    serviceType:     pick(SERVICE_TYPES),
    status:          pick(STATUSES),
    serviceCost:     randInt(50, 2500),
    serviceDate,
    nextServiceDate,
    mileage:         randInt(5_000, 180_000),
    location:        pick(LOCATIONS),
  };
});

// ─── Mock async API  (swap this function body for real fetch() later) ─────────

export interface FetchFleetParams {
  page?: number;       // 1-indexed
  pageSize?: number;
  search?: string;
}

export interface FetchFleetResult {
  data: FleetRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function fetchFleetData(
  params: FetchFleetParams = {}
): Promise<FetchFleetResult> {
  // Simulate ~400 ms network round-trip
  await new Promise((r) => setTimeout(r, 400));

  const { page = 1, pageSize = 10, search = "" } = params;

  let rows = [...mockFleetData];

  // Server-side search simulation
  if (search.trim()) {
    const q = search.toLowerCase();
    rows = rows.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q))
    );
  }

  const total      = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start      = (page - 1) * pageSize;
  const data       = rows.slice(start, start + pageSize);

  return { data, total, page, pageSize, totalPages };
}
