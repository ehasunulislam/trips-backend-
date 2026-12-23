import { BookingStatus } from "../../../generated/prisma/enums";

export interface ICreateBookingPayload {
  carId: string;
  startDate: string;
  endDate: string;  
  pickupLocation: string;
  dropoffLocation: string;
}

export interface IUpdateBookingStatusPayload {
  status: BookingStatus;
}
