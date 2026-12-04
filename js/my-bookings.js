// Import headerFooter
import { loadHeaderFooter } from "./ui.mjs";
import { getBookings, cancelBooking } from "./storage.mjs";
import { getBarbers, getServices } from "./data.mjs";

loadHeaderFooter(); //Inserts shared header and footer

const list = document.querySelector("#bookings-list");

let services = [];
let barbers = [];

// Draw every saved booking, soonest first
function renderBooking() {
    list.innerHTML = "";    // clear old content

    // Sort by date, then by time
    const bookings = getBookings().sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    );

    if (bookings.length === 0){
        list.textContent  = "No booking yet. Book your first cut!";
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to midnight for accurate comparison

    bookings.forEach((booking) => {
        const service = services.find((s) => s.id === booking.serviceId);
        const bookingBarber = barbers.find((b) => b.id === booking.barberId);
         
        // "Wed 2026-12-10"
        const niceDate = new Date(`${booking.date}T00:00:00`).toLocaleDateString("en-GB", {
            weekday: "short", day: "numeric", month:"short", year: "numeric"
        });

        // Build one card per booking
        const card = document.createElement("article");
        card.className = "booking-card";
        // Dim old bookings
        const bookingDate = new Date(`${booking.date}T00:00:00`);
        if (bookingDate < today) card.classList.add("past");

        
        const title = document.createElement("h2");
        title.textContent = `${service ? service.name : "Service"} with ${bookingBarber ? bookingBarber.name : "barber"}`;

        const when = document.createElement("p");
        when.textContent = `${niceDate} at ${booking.time}`;

        const price = document.createElement("p");
        price.textContent = `GHS ${booking.price}`;

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel booking";
        cancelButton.dataset.id = booking.id;    // remember which booking this button cancels 
        
        card.append(title, when, price, cancelButton);
        list.appendChild(card);
    });
}

// one listener on the list handles every Cancel button 
list.addEventListener("click", (event) => {
    // only the Cancel buttons have a data-id
    const id = event.target.dataset.id;
    if (!id) return;

    // Ask first, because a cancelled booking can't be brought back
    if (confirm("Cancel this booking?")){
        cancelBooking(id);
        renderBooking();    // Redraw the list without it
    }

});


async function init() {
    [services, barbers] = await Promise.all([getServices(), getBarbers()]);
    renderBooking();
}

init();