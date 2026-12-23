import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { BookingService } from "./booking.service";


/* making the booking with payment and no docubble payment functionality */
const createBooking = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.createBookingPayment(req.user!.email, req.body);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Booking created. Proceed to payment.",
    data: result,
  });
});


/* verify the payment functioanlity */
const verifyPayment = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.verifyPayment(req.body.sessionId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment verified and booking confirmed!",
    data: result,
  });
});


/* History check with role based functionality */
const getMyBookings = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.getBookingsByRole(req.user!);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
});


/* Booking status update functionality (Driver/Admin: APPROVED/COMPLETED/CANCELLED, Passenger: CANCELLED) */
const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.updateBookingStatus(
    req.params.id as string,
    req.user!,
    req.body.status
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `Booking status updated to ${req.body.status}`,
    data: result,
  });
});


/* Dashboard statistics (Admin, Driver, Passenger Real-time)  */
const getDashboardStats = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingService.getDashboardStats(req.user!);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Dashboard stats retrieved successfully",
    data: result,
  });
});

export const BookingController = {
  createBooking,
  verifyPayment,
  getMyBookings,
  updateBookingStatus,
  getDashboardStats
};