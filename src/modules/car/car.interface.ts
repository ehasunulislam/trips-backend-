import { Gender } from "../../../generated/prisma/enums";

export interface IUpdateDriverProfile {
    userEmail: string
    licenseNumber: string;
    nidNumber: string;
    gender: Gender;
    experienceYears: number;
}

export interface ICreateCarPayload {
  name: string;
  brand: string;
  model: string;
  carNumber: string;
  color: string;
  frontImage: string;
  pricePerDay: number;
  seats?: number;
  location: string;
}

export interface IUpdateCarPayload extends Partial<ICreateCarPayload> {
  status?: "AVAILABLE" | "UNAVAILABLE";
}

export interface ICarFilterQuery {
  searchTerm?: string;
  brand?: string;
  location?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  status?: "AVAILABLE" | "UNAVAILABLE";
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: string;
  limit?: string;
}

