import { VehicleType, FuelType } from "@/types/vehicle.types";

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  [VehicleType.TWO_WHEELER]: "2 Wheeler",
  [VehicleType.THREE_WHEELER]: "3 Wheeler",
  [VehicleType.FOUR_WHEELER]: "4 Wheeler",
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  [FuelType.PETROL]: "Petrol",
  [FuelType.DIESEL]: "Diesel",
  [FuelType.CNG]: "CNG",
  [FuelType.ELECTRIC]: "Electric",
  [FuelType.HYBRID]: "Hybrid",
  [FuelType.LPG]: "LPG",
};

export const VEHICLE_TYPE_OPTIONS = Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const FUEL_TYPE_OPTIONS = Object.entries(FUEL_TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));
