// Handles the booking form: validation, safety checks, saving, and the redirect.
import { findClosure, getBookings, saveBooking } from "./storage.mjs";
import { getAvailableSlots } from "./data.mjs";
import { validateBooking } from "./validate.mjs";


// booking.js passes in what this file needs from the page;
// selected     = the customer's choices so far
// getService   = a function that  finds a service by its ID
// getBarber    = a function that returns the chosen barber
// refreshSlots = a function that redraws the time slots
export function setupBookingForm({selected, getService, getBarber, refreshSlots}) {
    // Form and errors selector 
    const form = document.querySelector("#booking-form");
    const errorBox = document.querySelector("#form-errors");

    // When "Book Now" is clicked 
    form.addEventListener("submit", (e) => {
        e.preventDefault(); // Stop the page from reloading

        const name = document.querySelector("#customer-name").value;
        const phone = document.querySelector("#customer-phone").value;

        // Check the choices the browser can't see
        const errors = validateBooking(selected, name, phone);
        if (errors.length > 0) {
            errorBox.innerHTML = `<ul>${errors.map((msg) => `<li>${msg}</li>`).join("")}</ul>`;
            return;     // stop here let the customer fix things
        }

        const barber = getBarber();
        const service = getService(selected.serviceId);

        // Safety check: the day may have been closed since the page loaded
        if(findClosure(selected.date, barber.id)) {
            errorBox.textContent = "Sorry, we are closed on this day. Please choose another date.";
            return;
        }

        // Safety check: the time may have been taken since the slots were drawn
        const booked = getBookings().filter(
            (b) => b.barberId === barber.id && b.date === selected.date
        );
        const stillFree = getAvailableSlots(barber, selected.date, service.durationMinutes, booked);
        if (!stillFree.includes(selected.time)) {
            errorBox.textContent = "Sorry, that time was just taken. Please select another.";
            refreshSlots(selected.date, barber);    // redraw the free times
            return;
        }

        // Everything is fine: save. These exact names are what the time slots read.
        const saved = saveBooking({
            serviceId: selected.serviceId,
            barberId: selected.barberId,
            date: selected.date,
            time: selected.time,
            durationMinutes: service.durationMinutes,
            price: service.price,
            name: name.trim(),
            phone: phone.trim()
        });

        if(!saved) {
            errorBox.textContent = "Sorry, we couldn't save your booking. Your browser may be blocking storage, Please try again.";
            return;
        }

        // Go to the confirmation page and pass the booking ID in the address
        window.location.href = `confirmation.html?id=${saved.id}`;

    });

}

