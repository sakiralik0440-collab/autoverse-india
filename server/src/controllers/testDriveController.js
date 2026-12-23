import prisma from "../config/prisma.js";
import sendEmail from "../utils/emailService.js";

// FRONTEND TRACKING URL
const CLIENT_URL = (
  process.env.CLIENT_URL || "http://localhost:5173"
).replace(/\/+$/, "");

const TRACKING_URL = `${CLIENT_URL}/track-test-drive`;

// REUSABLE TRACK BOOKING BUTTON
const trackingButton = `
  <div style="text-align: center; margin: 25px 0;">
    <a
      href="${TRACKING_URL}"
      style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 15px;"
    >
      Track Your Booking
    </a>
  </div>

  <p style="font-size: 13px; color: #555;">
    If the button does not work, open this link:<br />
    <a href="${TRACKING_URL}">${TRACKING_URL}</a>
  </p>
`;

// GET ALL TEST DRIVE REQUESTS
export const getAllTestDriveRequests = async (req, res) => {
  try {
    const { status } = req.query;

    const requests = await prisma.testDriveRequest.findMany({
      where: status ? { status } : {},
      include: {
        vehicle: true,
        dealer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    console.error("Get Test Drive Requests Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch test drive requests",
    });
  }
};

// GET SINGLE TEST DRIVE REQUEST
export const getSingleTestDriveRequest = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID",
      });
    }

    const request = await prisma.testDriveRequest.findUnique({
      where: { id },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Test drive request not found",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error("Get Single Test Drive Request Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch request",
    });
  }
};

// UPDATE REQUEST STATUS + CUSTOMER EMAIL
export const updateTestDriveStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "completed",
    ];

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const existingRequest = await prisma.testDriveRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Test drive request not found",
      });
    }

    const oldStatus = existingRequest.status;

    const updatedRequest = await prisma.testDriveRequest.update({
      where: { id },
      data: { status },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    // SEND EMAIL ONLY WHEN STATUS ACTUALLY CHANGES
    if (updatedRequest.email && oldStatus !== status) {
      const emailMessages = {
        approved: {
          subject: "Test Drive Booking Approved - AutoVerse India",
          title: "Your Booking Has Been Approved!",
          description:
            "Great news! Your test drive request has been approved. Please visit the selected dealer on your scheduled date.",
        },

        rejected: {
          subject: "Test Drive Booking Update - AutoVerse India",
          title: "Your Booking Has Been Rejected",
          description:
            "We regret to inform you that your test drive request could not be approved. Please contact the dealer for further assistance.",
        },

        completed: {
          subject: "Test Drive Completed - AutoVerse India",
          title: "Thank You for Taking a Test Drive!",
          description:
            "Your test drive has been marked as completed. Thank you for choosing AutoVerse India!",
        },
      };

      const emailContent = emailMessages[status];

      if (emailContent) {
        try {
          await sendEmail({
            to: updatedRequest.email,
            subject: emailContent.subject,

            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #222;">

                <h2 style="color: #2563eb;">AutoVerse India</h2>

                <h3>${emailContent.title}</h3>

                <p>Hello ${updatedRequest.customerName},</p>

                <p>${emailContent.description}</p>

                <div style="background: #f3f4f6; padding: 18px; border-radius: 8px;">

                  <p><strong>Booking ID:</strong> ${updatedRequest.id}</p>

                  <p><strong>Vehicle ID:</strong> ${updatedRequest.vehicleId}</p>

                  <p><strong>Dealer ID:</strong> ${updatedRequest.dealerId}</p>

                  <p><strong>New Status:</strong> ${status.toUpperCase()}</p>

                </div>

                ${trackingButton}

                <p>Thank you for choosing AutoVerse India!</p>

                <hr />

                <p style="color: #777; font-size: 12px;">
                  This is an automated email. Please do not reply.
                </p>

              </div>
            `,
          });

          console.log(`Booking ${status} email sent successfully!`);
        } catch (emailError) {
          console.error(
            "Status Notification Email Failed:",
            emailError.message
          );
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Request status updated successfully",
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Update Test Drive Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update request status",
    });
  }
};

// DELETE TEST DRIVE REQUEST
export const deleteTestDriveRequest = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID",
      });
    }

    const existingRequest = await prisma.testDriveRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Test drive request not found",
      });
    }

    await prisma.testDriveRequest.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Test drive request deleted successfully",
    });
  } catch (error) {
    console.error("Delete Test Drive Request Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete request",
    });
  }
};

// CREATE PUBLIC TEST DRIVE REQUEST
export const createTestDriveRequest = async (req, res) => {
  try {
    const {
      vehicleId,
      dealerId,
      customerName,
      phone,
      email,
      preferredDate,
      preferredTime,
      message,
    } = req.body;

    // VALIDATE REQUIRED FIELDS
    if (
      !vehicleId ||
      !dealerId ||
      !customerName?.trim() ||
      !phone?.trim() ||
      !preferredDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const parsedVehicleId = Number(vehicleId);
    const parsedDealerId = Number(dealerId);
    const parsedDate = new Date(preferredDate);
    const normalizedPhone = phone.trim();

    if (
      !Number.isInteger(parsedVehicleId) ||
      !Number.isInteger(parsedDealerId) ||
      parsedVehicleId <= 0 ||
      parsedDealerId <= 0 ||
      Number.isNaN(parsedDate.getTime()) ||
      !/^[0-9]{10}$/.test(normalizedPhone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle, dealer, phone number or preferred date",
      });
    }

    // CHECK VEHICLE
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: parsedVehicleId },
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    // CHECK DEALER
    const dealer = await prisma.dealer.findUnique({
      where: { id: parsedDealerId },
    });

    if (!dealer) {
      return res.status(404).json({
        success: false,
        message: "Dealer not found",
      });
    }

    // CHECK DUPLICATE ACTIVE BOOKING
    const duplicateRequest = await prisma.testDriveRequest.findFirst({
      where: {
        vehicleId: parsedVehicleId,
        dealerId: parsedDealerId,
        phone: normalizedPhone,
        preferredDate: parsedDate,
        status: {
          in: ["pending", "approved"],
        },
      },
    });

    if (duplicateRequest) {
      return res.status(409).json({
        success: false,
        message:
          "You already have an active test drive booking for this vehicle, dealer and date.",
      });
    }

    // SAVE BOOKING
    const request = await prisma.testDriveRequest.create({
      data: {
        vehicleId: parsedVehicleId,
        dealerId: parsedDealerId,
        customerName: customerName.trim(),
        phone: normalizedPhone,
        email: email?.trim() || null,
        preferredDate: parsedDate,
        preferredTime: preferredTime?.trim() || null,
        message: message?.trim() || null,
        status: "pending",
      },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    // SEND CUSTOMER BOOKING CONFIRMATION EMAIL
    if (request.email) {
      try {
        const formattedDate = request.preferredDate.toLocaleDateString(
          "en-IN",
          {
            day: "numeric",
            month: "long",
            year: "numeric",
          }
        );

        await sendEmail({
          to: request.email,
          subject: "Test Drive Booking Confirmation - AutoVerse India",

          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #222;">

              <h2 style="color: #2563eb;">AutoVerse India</h2>

              <h3>Test Drive Booking Received!</h3>

              <p>Hello ${request.customerName},</p>

              <p>
                Thank you for choosing AutoVerse India.
                Your test drive request has been successfully submitted.
              </p>

              <div style="background: #f3f4f6; padding: 18px; border-radius: 8px;">

                <p><strong>Booking ID:</strong> ${request.id}</p>

                <p><strong>Vehicle ID:</strong> ${request.vehicleId}</p>

                <p><strong>Dealer ID:</strong> ${request.dealerId}</p>

                <p><strong>Preferred Date:</strong> ${formattedDate}</p>

                <p><strong>Preferred Time:</strong> ${request.preferredTime || "Not specified"}</p>

                <p><strong>Status:</strong> Pending</p>

              </div>

              <p>
                Our team will review your request and update you about
                your booking.
              </p>

              ${trackingButton}

              <p>Thank you for choosing AutoVerse India!</p>

              <hr />

              <p style="color: #777; font-size: 12px;">
                This is an automated email. Please do not reply.
              </p>

            </div>
          `,
        });

        console.log("Customer booking confirmation email sent!");
      } catch (emailError) {
        console.error(
          "Booking Confirmation Email Failed:",
          emailError.message
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: "Test drive request submitted successfully",
      data: request,
    });
  } catch (error) {
    console.error("Create Test Drive Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit test drive request",
    });
  }
};

// TRACK TEST DRIVE BOOKING - PUBLIC
export const trackTestDriveBooking = async (req, res) => {
  try {
    const { bookingId, phone } = req.body;

    const id = Number(bookingId);
    const normalizedPhone = String(phone || "").trim();

    // VALIDATE INPUT
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !/^[0-9]{10}$/.test(normalizedPhone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Booking ID and 10-digit mobile number",
      });
    }

    // VERIFY BOOKING ID AND REGISTERED PHONE NUMBER
    const booking = await prisma.testDriveRequest.findFirst({
      where: {
        id,
        phone: normalizedPhone,
      },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message:
          "Booking not found. Please check your Booking ID and mobile number.",
      });
    }

    // RETURN CUSTOMER-FACING INFORMATION
    return res.status(200).json({
      success: true,
      message: "Booking details fetched successfully",
      data: {
        bookingId: booking.id,
        customerName: booking.customerName,
        status: booking.status,
        preferredDate: booking.preferredDate,
        preferredTime: booking.preferredTime,
        vehicle: booking.vehicle,
        dealer: booking.dealer,
        createdAt: booking.createdAt,
      },
    });
  } catch (error) {
    console.error("Track Test Drive Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to track booking",
    });
  }
};


// CANCEL TEST DRIVE BOOKING - PUBLIC
export const cancelTestDriveBooking = async (req, res) => {
  try {
    const { bookingId, phone } = req.body;

    const id = Number(bookingId);
    const normalizedPhone = String(phone || "").trim();

    // VALIDATE INPUT
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !/^[0-9]{10}$/.test(normalizedPhone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Booking ID and 10-digit mobile number",
      });
    }

    // FIND BOOKING
    const booking = await prisma.testDriveRequest.findFirst({
      where: {
        id,
        phone: normalizedPhone,
      },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found. Please check your details.",
      });
    }

    // ONLY PENDING BOOKINGS CAN BE CANCELLED
    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `This booking cannot be cancelled because its status is ${booking.status}.`,
      });
    }

    // ATOMICALLY UPDATE ONLY IF STILL PENDING
    const cancellation = await prisma.testDriveRequest.updateMany({
      where: {
        id,
        phone: normalizedPhone,
        status: "pending",
      },
      data: {
        status: "cancelled",
      },
    });

    if (cancellation.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Booking status has changed. Please track your booking again.",
      });
    }

    // FETCH UPDATED BOOKING
    const updatedBooking = await prisma.testDriveRequest.findUnique({
      where: { id },
      include: {
        vehicle: true,
        dealer: true,
      },
    });

    // SEND CANCELLATION EMAIL
    if (updatedBooking.email) {
      try {
        await sendEmail({
          to: updatedBooking.email,
          subject: "Test Drive Booking Cancelled - AutoVerse India",

          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #222;">

              <h2 style="color: #2563eb;">AutoVerse India</h2>

              <h3>Your Booking Has Been Cancelled</h3>

              <p>Hello ${updatedBooking.customerName},</p>

              <p>
                Your test drive booking has been successfully cancelled
                as requested.
              </p>

              <div style="background: #f3f4f6; padding: 18px; border-radius: 8px;">

                <p><strong>Booking ID:</strong> ${updatedBooking.id}</p>

                <p><strong>Vehicle ID:</strong> ${updatedBooking.vehicleId}</p>

                <p><strong>Dealer ID:</strong> ${updatedBooking.dealerId}</p>

                <p><strong>Status:</strong> CANCELLED</p>

              </div>

              ${trackingButton}

              <p>Thank you for choosing AutoVerse India.</p>

              <hr />

              <p style="color: #777; font-size: 12px;">
                This is an automated email. Please do not reply.
              </p>

            </div>
          `,
        });

        console.log("Booking cancellation email sent successfully!");
      } catch (emailError) {
        console.error(
          "Cancellation Email Failed:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Your test drive booking has been cancelled successfully.",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Cancel Test Drive Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
    });
  }
};
