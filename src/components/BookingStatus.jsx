

import React, { useCallback, useEffect, useState } from "react";
import { getBookings } from "../services/bookingService";
import "../styles/BookingStatus.css";

const statusSteps = [
    "Booking Submitted",
    "Payment Completed",
    "Booking Confirmed",
    "Driver Assigned",
    "Driver Accepted",
    "Ride In Progress",
    "Ride Completed"
];

const statusProgress = {
    "pending": 0,
    "payment completed": 1,
    "confirmed": 2,
    "driver assigned": 3,
    "accepted": 4,
    "in progress": 5,
    "completed": 6
};

const getStatus = (booking) =>
    String(booking.booking_status || "Pending").trim();

const getStatusClass = (status) => {
    const normalized = status.toLowerCase();

    if (normalized === "completed") return "completed";
    if (normalized === "cancelled") return "cancelled";
    if (normalized === "pending") return "pending";

    return "active";
};

const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleString("en-ZA", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

const BookingStatus = ({ refreshKey = 0 }) => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBookings = useCallback(async (initial = false) => {
    try {
        if (initial) setLoading(true);

        const response = await getBookings();

        console.log("BOOKING STATUS RESPONSE:", response);

        const bookingList = response?.bookings || [];

        console.log("BOOKINGS FOUND:", bookingList);

        setBookings(bookingList);
        setError("");

    } catch (err) {
        console.error("BOOKING STATUS FETCH ERROR:", err);
        setError("Unable to retrieve your bookings.");
    } finally {
        if (initial) setLoading(false);
    }
    }, []);


    useEffect(() => {
        fetchBookings(true);

        const interval = setInterval(() => {
            fetchBookings(false);
        }, 15000);

        return () => clearInterval(interval);
    }, [fetchBookings, refreshKey]);

    if (loading) {
        return (
            <div className="booking-status-page">
                <p>Loading your booking statuses...</p>
            </div>
        );
    }

    return (
        <div className="booking-status-page">
            <div className="booking-status-heading">
                <div>
                    <h2>Booking Status</h2>
                    <p>Track your bookings and driver updates.</p>
                </div>

                <button
                    className="status-refresh-btn"
                    onClick={() => fetchBookings(false)}
                >
                    Refresh
                </button>
            </div>

            {error && <div className="status-error">{error}</div>}

            {bookings.length === 0 ? (
                <div className="no-status-bookings">
                    <h3>No bookings found</h3>
                    <p>Your booking updates will appear here.</p>
                </div>
            ) : (
                <div className="booking-status-list">
                    {bookings.map((booking) => {
                        const status = getStatus(booking);
                        const normalizedStatus = status.toLowerCase();
                        const isCancelled = normalizedStatus === "cancelled";
                        const canCancel = [
                            "pending",
                            "confirmed",
                            "driver assigned"
                        ].includes(normalizedStatus);

                        const currentStep =
                            statusProgress[normalizedStatus] ?? 0;

                        {canCancel && (
                            <button
                                className="cancel-booking-btn"
                                onClick={() => handleCancelBooking(booking.id)}
                            >
                                Cancel Booking
                            </button>
                        )}

                        const driverName = [
                            booking.driver_first_name,
                            booking.driver_last_name
                        ].filter(Boolean).join(" ");

                        return (
                            <div
                                className="booking-status-card"
                                key={booking.id}
                            >
                                <div className="booking-status-card-header">
                                    <div>
                                        <h3>
                                            Booking #{String(booking.id).slice(0, 8)}
                                        </h3>
                                        <p>
                                            Booked on: {formatDate(booking.created_at)}
                                        </p>
                                    </div>

                                    <span className={`status-badge ${getStatusClass(status)}`}>
                                        {status}
                                    </span>
                                </div>

                                <div className="booking-route-details">
                                    <div>
                                        <span>Pickup location</span>
                                        <strong>{booking.pickup_location}</strong>
                                    </div>

                                    <div>
                                        <span>Drop-off location</span>
                                        <strong>{booking.dropoff_location}</strong>
                                    </div>

                                    <div>
                                        <span>Pickup date and time</span>
                                        <strong>{formatDate(booking.pickup_datetime)}</strong>
                                    </div>

                                    <div>
                                        <span>Vehicle type</span>
                                        <strong>{booking.vehicle_type || "Not specified"}</strong>
                                    </div>
                                </div>

                                {isCancelled ? (
                                    <div className="cancelled-message">
                                        This booking has been cancelled.
                                    </div>
                                ) : (
                                    <div className="booking-progress">
                                        <h4>Booking progress</h4>

                                        <div className="progress-steps">
                                            {statusSteps.map((step, index) => {
                                                const completed = index <= currentStep;

                                                return (
                                                    <div
                                                        className={`progress-step ${completed ? "completed-step" : ""} ${index === currentStep ? "current-step" : ""}`}
                                                        key={step}
                                                    >
                                                        <div className="progress-circle">
                                                            {completed ? "✓" : index + 1}
                                                        </div>

                                                        <span>{step}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {booking.driver_first_name && (
                                    <div className="assigned-driver">
                                        <h4>Assigned Driver</h4>

                                        <p>
                                            <strong>Name:</strong>{" "}
                                            {driverName || "Not available"}
                                        </p>

                                        <p>
                                            <strong>Phone:</strong>{" "}
                                            {booking.driver_phone || "Not available"}
                                        </p>

                                        <p>
                                            <strong>Vehicle:</strong>{" "}
                                            {booking.driver_vehicle_type || "Not available"}
                                        </p>

                                        <p>
                                            <strong>Registration:</strong>{" "}
                                            {booking.driver_registration_number || "Not available"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default BookingStatus;
