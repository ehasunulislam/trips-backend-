import httpStatus from "http-status";
import { ICreateBookingPayload } from "./booking.interface";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../lib/prisma";
import { BookingStatus } from "../../../generated/prisma/enums";
import { stripe } from "../../lib/stripe";
import configur from "../../config/configur";


/* making the booking with payment and no docubble payment functionality */
const createBookingPayment = async(userEmail: string, payload: ICreateBookingPayload) => {
    const email = userEmail.trim().toLowerCase();

    // passenger availibility
    const passenger = await prisma.user.findUnique({ where: { email } });
    if (!passenger) {
        throw new AppError(httpStatus.NOT_FOUND, "Passenger not found");
    }

    // car availibility
    const car = await prisma.car.findUnique({ where: { id: payload.carId } });
    if (!car || car.status !== "AVAILABLE") {
        throw new AppError(httpStatus.BAD_REQUEST, "Car is not available for booking");
    }

    const start = new Date(payload.startDate);
    const end = new Date(payload.endDate);

    if (end < start) {
        throw new AppError(httpStatus.BAD_REQUEST, "End date must be after or equal to start date");
    }


    // no dubble booking and car (paid or approved) 
    const overlapingBooking = await prisma.booking.findFirst({
        where: {
            carId: payload.carId,
            status: { in: [BookingStatus.PAID, BookingStatus.APPROVED] },
            AND: [
                { startDate: { lte: end } },
                { endDate: { gte: start } },
            ],
        }
    })

    if (overlapingBooking) {
        throw new AppError(
        httpStatus.CONFLICT,
        "This car is already booked for the selected dates. Please choose different dates."
        );
    }

    // all-days and rent calculate
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);
    const totalAmount = totalDays * car.pricePerDay;


    // if the status -> PENDING then make the 'Booking'
    const booking = await prisma.booking.create({
        data: {
            carId: car.id,
            passengerId: passenger.id,
            startDate: start,
            endDate: end,
            totalDays,
            totalAmount,
            pickupLocation: payload.pickupLocation,
            dropoffLocation: payload.dropoffLocation,
            status: BookingStatus.PENDING,
            paymentStatus: false,
        },
    });


    // stripe checkout session 
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: email,
        line_items: [
        {
            price_data: {
            currency: "usd",
            product_data: {
                name: `${car.name} (${car.brand} ${car.model})`,
                description: `Rental for ${totalDays} day(s) | Pickup: ${payload.pickupLocation}`,
            },
            unit_amount: Math.round(totalAmount * 100),
            },
            quantity: 1,
        },
        ],
        metadata: {
        bookingId: booking.id,
        },
        success_url: `${configur.client_url}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${configur.client_url}/payment/cancel?booking_id=${booking.id}`,
    });

    return {
        booking,
        checkoutUrl: session.url
    }
}



export const BookingService = {
  createBookingPayment,
};