
import { useCallback, useEffect, useState } from "react";
import { getBookings } from "../services/bookingService";
import "../styles/UserDashboard.css";

function BookingStatus({ refreshKey = 0 }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getBookings();

            const allBookings = Array.isArray(response)
                ? response
                : response?.bookings ??
                  response?.data?.bookings ??
                  response?.data ??
                  [];

            if (!Array.isArray(allBookings)) {
                throw new Error("Invalid bookings response.");
            }

            const sortedBookings = [...allBookings].sort(
                (a, b) =>
                    new Date(b.created_at || b.pickup_datetime) -
                    new Date(a.created_at || a.pickup_datetime)
            );

            setBookings(sortedBookings);

        } catch (err) {
            console.error("Booking status error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to retrieve booking statuses."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings, refreshKey]);

    const normalizeStatus = (status) =>
        String(status || "pending")
            .trim()
            .toLowerCase()
            .replace(/[\s-]+/g, "_");

    const statusLabels = {
    pending: "Pending",
    "payment completed": "Payment Completed",
    confirmed: "Confirmed",
    "driver assigned": "Driver Assigned",
    accepted: "Driver Accepted",
    "in progress": "Ride In Progress",
    completed: "Completed",
    cancelled: "Cancelled"
};
{

    const progressSteps = [
    "Booking Submitted",
    "Payment Completed",
    "Booking Confirmed",
    "Driver Assigned",
    "Driver Accepted",
    "Ride In Progress",
    "Ride Completed"
]};

    const getProgressStep = (status) => {
    const normalized = String(status || "")
        .trim()
        .toLowerCase();

    const steps = {
        pending: 0,
        "payment completed": 1,
        confirmed: 2,
        "driver assigned": 3,
        accepted: 4,
        "in progress": 5,
        completed: 6
    };

    return steps[normalized] ?? -1;
};

    const getStatusClass = (status) => {
        const normalized = normalizeStatus(status);

        if (normalized === "completed") return "completed";
        if (normalized === "cancelled") return "cancelled";
        if (normalized === "rejected") return "rejected";
        if (normalized === "pending") return "pending";

        return "approved";
    };

        getProgressStep = (status) => {
        const normalizeStatus = (status) => String(status || "pending")
        .trim()
        .toLowerCase();

        const steps = {
            pending: 0,
            approved: 1,
            confirmed: 1,
            driver_assigned: 2,
            assigned: 2,
            in_progress: 3,
            completed: 4
        };

        return steps[normalized] ?? -1;
    };

    const progressSteps = [
        "Booking Submitted",
        "Booking Approved",
        "Driver Assigned",
        "Ride In Progress",
        "Ride Completed"
    ];

    const formatDate = (value) => {
        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-ZA", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getDriverName = (booking) => {
    if (!booking.driver_first_name) {
        return "";
    }

    return `${booking.driver_first_name} ${
        booking.driver_last_name || ""
    }`.trim();
};

    return (
        <div className="booking-status-page">

            <div className="booking-status-header">
                <div>
                    <h2>Booking Status</h2>
                    <p>Track the progress of your rides.</p>
                </div>

                <button
                    type="button"
                    className="refresh-bookings-button"
                    onClick={fetchBookings}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {loading && (
                <p role="status">Loading booking statuses...</p>
            )}

            {!loading && error && (
                <div className="booking-error" role="alert">
                    <p>{error}</p>

                    <button onClick={fetchBookings}>
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && bookings.length === 0 && (
                <div className="no-upcoming-bookings">
                    <h3>No bookings found</h3>
                    <p>Your booking progress will appear here.</p>
                </div>
            )}

            {!loading && !error && bookings.length > 0 && (
                <div className="booking-status-list">

                    {bookings.map((booking) => {
                        const status = normalizeStatus(
                            booking.booking_status
                        );

                        const currentStep = getProgressStep(status);

                        const isCancelled =
                            status === "cancelled" ||
                            status === "rejected";

                        const driverName = getDriverName(booking);

                        return (
                            <article
                                className="booking-status-card"
                                key={booking.id || booking.booking_id}
                            >

                                <div className="booking-status-card-header">

                                    <div>
                                        <h3>
                                            Booking #
                                            {booking.booking_id || booking.id}
                                        </h3>

                                        <span>
                                            Pickup date:{" "}
                                            {formatDate(
                                                booking.pickup_datetime
                                            )}
                                        </span>
                                    </div>

                                    <span
                                        className={`status-badge ${getStatusClass(status)}`}
                                    >
                                        {statusLabels[status] ||
                                            booking.booking_status ||
                                            "Pending"}
                                    </span>

                                </div>

                                <div className="booking-route-details">
                                    <p>
                                        <strong>Pickup:</strong>{" "}
                                        {booking.pickup_location}
                                    </p>

                                    <p>
                                        <strong>Destination:</strong>{" "}
                                        {booking.dropoff_location}
                                    </p>

                                    <p>
                                        <strong>Vehicle:</strong>{" "}
                                        {booking.vehicle_type}
                                    </p>

                                    <p>
                                        <strong>Passengers:</strong>{" "}
                                        {booking.passengers}
                                    </p>

                                    {driverName && (
                                        <p>
                                            <strong>Assigned Driver:</strong>{" "}
                                            {driverName}
                                        </p>
                                    )}
                                </div>

                                {isCancelled ? (
                                    <div className="booking-final-status">
                                        <strong>
                                            {statusLabels[status]}
                                        </strong>

                                        <p>
                                            {status === "cancelled"
                                                ? "This booking has been cancelled."
                                                : "This booking was not approved."}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="booking-progress">

                                        <h4>Booking Progress</h4>

                                        <div className="booking-progress-steps">

                                            {progressSteps.map(
                                                (step, index) => (
                                                    <div
                                                        key={step}
                                                        className={`progress-step ${
                                                            index <= currentStep
                                                                ? "completed-step"
                                                                : ""
                                                        }`}
                                                    >
                                                        <span className="progress-circle">
                                                            {index < currentStep
                                                                ? "✓"
                                                                : index + 1}
                                                        </span>

                                                        <span className="progress-label">
                                                            {step}
                                                        </span>
                                                    </div>
                                                )
                                            )}

                                        </div>

                                    </div>
                                )}

                            </article>
                        );
                    })}

                </div>
            )}

        </div>
    );
}

export default BookingStatus;
