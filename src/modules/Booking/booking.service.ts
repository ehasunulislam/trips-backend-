import httpStatus from "http-status";
import { ICreateBookingPayload } from "./booking.interface";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../lib/prisma";
import { BookingStatus, UserRole } from "../../../generated/prisma/enums";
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
            currency: "bdt", 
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


/* verify the payment functioanlity */
const verifyPayment = async (sessionId: string) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    throw new AppError(httpStatus.BAD_REQUEST, "Payment is not completed yet");
  }

  const bookingId = session.metadata?.bookingId;
  if (!bookingId) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid payment session metadata");
  }

  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: BookingStatus.PAID,
      paymentStatus: true,
      transactionId: (session.payment_intent as string) || session.id,
    },
    include: {
      car: true,
    },
  });

  return updatedBooking;
};


/* History check with role based functionality */
const getBookingsByRole = async (user: { email: string; role: UserRole }) => {
  const email = user.email.trim().toLowerCase();

  // admin process  
  if (user.role === UserRole.ADMIN) {
    return await prisma.booking.findMany({
      include: {
        car: true,
        passenger: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }


  // driver process
  if (user.role === UserRole.DRIVER) {
    return await prisma.booking.findMany({
      where: {
        car: { owner: { email } },
      },
      include: {
        car: true,
        passenger: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // PASSENGER
  return await prisma.booking.findMany({
    where: {
      passenger: { email },
    },
    include: {
      car: {
        include: {
          owner: { select: { name: true, email: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};


/* Booking status update functionality (Driver/Admin: APPROVED/COMPLETED/CANCELLED, Passenger: CANCELLED) */
const updateBookingStatus = async (
  bookingId: string,
  user: { email: string; role: UserRole },
  status: BookingStatus
) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      car: { include: { owner: true } },
      passenger: true,
    },
  });

  if (!booking) {
    throw new AppError(httpStatus.NOT_FOUND, "Booking not found");
  }

  const email = user.email.trim().toLowerCase();

  // passenger can cancel booking when it's pending
  if (user.role === UserRole.PASSENGER) {
    if (booking.passenger.email.toLowerCase() !== email || status !== BookingStatus.CANCELLED) {
      throw new AppError(httpStatus.FORBIDDEN, "You can only cancel your own booking");
    }
  }

  // Driver update the their own car status 
  if (user.role === UserRole.DRIVER && booking.car.owner.email.toLowerCase() !== email) {
    throw new AppError(httpStatus.FORBIDDEN, "You are not authorized for this booking");
  }

  return await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
  });
};


/* Dashboard statistics (Admin, Driver, Passenger Real-time)  */
const getDashboardStats = async (user: { email: string; role: UserRole }) => {
  const email = user.email.trim().toLowerCase();

  if (user.role === UserRole.ADMIN) {
    const [totalUsers, totalDrivers, totalCars, totalBookings, revenueAgg] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: UserRole.DRIVER } }),
      prisma.car.count(),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { paymentStatus: true },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      totalUsers,
      totalDrivers,
      totalCars,
      totalBookings,
      totalRevenue: revenueAgg._sum.totalAmount || 0,
    };
  }

  if (user.role === UserRole.DRIVER) {
    const [myCars, myBookings, earningsAgg] = await Promise.all([
      prisma.car.count({ where: { owner: { email } } }),
      prisma.booking.count({ where: { car: { owner: { email } } } }),
      prisma.booking.aggregate({
        where: { car: { owner: { email } }, paymentStatus: true },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      myCars,
      myBookings,
      totalEarnings: earningsAgg._sum.totalAmount || 0,
    };
  }

  // PASSENGER
  const [totalBookings, completedBookings, spentAgg] = await Promise.all([
    prisma.booking.count({ where: { passenger: { email } } }),
    prisma.booking.count({ where: { passenger: { email }, status: BookingStatus.COMPLETED } }),
    prisma.booking.aggregate({
      where: { passenger: { email }, paymentStatus: true },
      _sum: { totalAmount: true },
    }),
  ]);

  return {
    totalBookings,
    completedBookings,
    totalSpent: spentAgg._sum.totalAmount || 0,
  };
};




export const BookingService = {
  createBookingPayment,
  verifyPayment,
  getBookingsByRole,
  updateBookingStatus,
  getDashboardStats
};