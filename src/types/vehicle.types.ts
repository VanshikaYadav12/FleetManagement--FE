export const VehicleType = {
  TWO_WHEELER: "2_wheeler",
  THREE_WHEELER: "3_wheeler",
  FOUR_WHEELER: "4_wheeler",
} as const;

export type VehicleType = typeof VehicleType[keyof typeof VehicleType];

export const FuelType = {
  PETROL: "petrol",
  DIESEL: "diesel",
  CNG: "cng",
  ELECTRIC: "electric",
  HYBRID: "hybrid",
  LPG: "lpg",
} as const;

export type FuelType = typeof FuelType[keyof typeof FuelType];
