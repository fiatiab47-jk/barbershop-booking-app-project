// Import headerFooter
import { loadHeaderFooter } from "./ui.mjs";
import { getBookings } from "./storage.mjs";
import { getBarbers, getServices } from "./data.mjs";
import { setupBookingForm } from "./bookingForm.mjs";

loadHeaderFooter(); //Inserts shared header and footer

const details = document.querySelector("#confirmation-details");

async function init() {
    // Read the booking ID from the address: confirmation.html?id=123
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    // Find the saved booking with that ID (undefined if there isn't one)
    const booking = getBookings().find((b) => b.id === id);

    if(!booking) {
        details.textContent = "Sorry, we could not find that booking.";
        return;
    }

    // Load the shop data so we can show names instead of IDs
    const [services, barbers] = await Promise.all([getServices(), getBarbers()]);
    const service = services.find((s) => s.id === booking.serviceId);
    const barber = barbers.find((b) => b.id === booking.barberId);

    // "2026-12-10" becomes "Thursday, 10 December 2026"
    const niceDate = new Date(`${booking.date}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month:"long", year: "numeric"
    });

    // Create label and value pairs for the booking summary
    const list = document.createElement("dl");

    const rows = [
        ["Service", service ? service.name : "Unknown service"],
        ["Barber", barber ? barber.name : "Unknown barber"],
        ["Date", niceDate],
        ["Time", booking.time],
        ["Price", `GHS ${booking.price}`],
        ["Name", booking.name],
        ["Phone", booking.phone]
    ];

    // Build a description list. textContent is used so that anything the 
    // CUSTOMER typed is shown as text I never run as HTML .
    rows.forEach(([label, value]) => {
        const term = document.createElement("dt");
        term.textContent = label;

        const description = document.createElement("dd");
        description.textContent = value;

        list.append(term, description);
    });

    details.innerHTML = "";     //clear the old content
    details.appendChild(list);
}

init();

