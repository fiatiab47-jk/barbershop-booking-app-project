// Import headerFooter
import { loadHeaderFooter, renderWeatherCards, renderTimeSlots} from "./ui.mjs";
import ShopApi from "./ShopApi.mjs";
import { findClosure, getBookings } from "./storage.mjs";
import { getHoursForDate, getBarbers, getServices, getAvailableSlots } from "./data.mjs";
import { setupBookingForm } from "./bookingForm.mjs";


loadHeaderFooter(); //Inserts shared header and footer

const api = new  ShopApi(5.70, -0.30, "GH");
const serviceBox = document.querySelector("#service-options");
const barberBox = document.querySelector("#barber-options");

// The dropdowns and their titles from booking.html
const serviceDropdown = document.querySelector("#service-dropdown");
const serviceSummary = document.querySelector("#service-summary");
const barberDropdown = document.querySelector("#barber-dropdown");
const barberSummary = document.querySelector("#barber-summary");
// Date and Weather cards selector
const dateInput = document.querySelector("#booking-date");
const weatherCards = document.querySelector("#weather-cards");


// Filled from .json files
let services = [];
let barbers = [];

// What the client has chosen so far
const selected = {serviceId: null, barberId: null, date: null, time:null};

// services and barbers (current card)
// One template for every service
function serviceTemplate(service) {
    return `
        <label class="option-card" service-card>
            <input type="radio" name="service" value="${service.id}">
            <img src="${service.image}" alt="Sample of ${service.name}" width="300" height="300" loading="lazy">
            <span class="option-name">${service.name}${service.popular ? " (Popular)" : ""}</span>
            <span>${service.currency} ${service.price} | ${service.durationMinutes} min</span>
            <span>${service.description}</span>
        </label>`;
}

// One template for every barber
function barberTemplate(barber) {
    return `
        <label class="option-card barber-card">
            <input type="radio" name="barber" value="${barber.id}">
            <div class="card-tex">
                <span class="option-name">${barber.name}</span>
                <span>${barber.title}</span>
                <span>${barber.experienceYears} years of experience</span>
                <span>${barber.rating} rating</span>
            </div>
            <img src="${barber.photo}" alt="Professional portrait of ${barber.name}, ${barber.title}, at the barbershop" width="80" height="80" loading="lazy">
        </label>`;
}


// Draw the services: map() makes one HTML string per service, 
// join() combine them
function renderServices() {
    serviceBox.innerHTML = services.map(serviceTemplate).join("");
}

// Draw a list of barbers, or a helpful message if the list is empty
function renderBarbers(list, emptyMessage) {
    if (list.length === 0) {
        barberBox.innerHTML = `<p>${emptyMessage}</p>`;
        return;
    }
    barberBox.innerHTML = list.map(barberTemplate).join("");
}

// When a service is chosen, show only the barbers who offer it
serviceBox.addEventListener("change", (event) => {
    selected.serviceId = event.target.value;
    selected.barberId = null;

    // Show the chosen service in the dropdown title, then close it
    const chosen = services.find((service) => service.id ===selected.serviceId);
    serviceSummary.textContent = `Service: ${chosen.name}`;
    serviceDropdown.open = false;


    // Reset the barber dropdown, fill it with matching barbers, and open it
    barberSummary.textContent = "2. Choose a barber";  
    const matches = barbers.filter((barber) => barber.services?.includes(selected.serviceId));
    renderBarbers(matches, "Sorry, no barber is available for this service yet.");
    // Opens barber dropdown
    barberDropdown.open = true;
    // Barber was reset so, recheck the day
    updateDayInfo(selected.date, getSelectedBarber());
});

// Remember which barber was chosen
barberBox.addEventListener("change", (e) => {
    selected.barberId = e.target.value;

    const chosen = barbers.find((barber) => barber.id === selected.barberId);
    if (!chosen) return;    // Stop if no barber matches, instead of crashing
    barberSummary.textContent = `Barber: ${chosen.name}`;
    barberDropdown.open = false;
    // callback: Recheck the day when a barber is changed
    updateDayInfo(selected.date, getSelectedBarber());
});

//  Available Time Slots
function showTimeSlots(date, barber) {
    const timeSlots = document.querySelector("#time-slots");
    const service = services.find((s) => s.id === selected.serviceId);
    if (!service || !barber) {
        timeSlots.innerHTML = "<p>Choose a service and a barber to see available times.</p>";
        return;
    }

    // only this barber's bookings on this date matter
    const booked = getBookings().filter(
        (bookings) => bookings.barberId === barber.id && bookings.date === date
    );

    const slots = getAvailableSlots(barber, date, service.durationMinutes, booked);
    renderTimeSlots(slots, timeSlots, "No times left on this day. Try another day or barber.");

}


// Check the chosen date for weather, closures, working hours and holidays
async function updateDayInfo(date, barber) {
    const message = document.querySelector("#holiday-message");
    const timeSlots = document.querySelector("#time-slots");

    if (!date) return;      // Nothing to check without a date

    message.textContent = "";    // clear the old message
    selected.time = null;    // the old time may no longer be free

    // don't allow dates in the past (typing a date can skip the picker's limit)
    if (date < dateInput.min) {
        message.textContent = "Please choose today or a future date.";
        weatherCards.innerHTML = "";
        timeSlots.innerHTML = "";
        return;
    }

    // Weather for the chosen day and the next two days (empty list if none)
    const days = await api.getWeather(date);
    renderWeatherCards(days, date, weatherCards);

    // - A closure blocks the day completely: show the message, hide the slots
    const closure = findClosure(date, barber?.id);  // barber may not be chosen yet
    if (closure){
        // Show apology message on the bookings if 
        // closure is found for a date and a barber
        message.textContent = closure.reason;
        timeSlots.innerHTML = "";   // the caller hides the time slot
        return;    
    }   

    // -The  barber does not work that day of the week
    if (barber && !getHoursForDate(barber, date)) {
        message.textContent = `${barber.name} does not work on this day.`;
        timeSlots.innerHTML = "";   // the caller hides the time slot
        return;
    }
     
    // A public holiday is only a note, because the shop may still be open
    const holiday = await api.findHoliday(date);
    // condition ? value if true : value if false
        message.textContent = holiday ? 
        `Public holiday: ${holiday.name}. We may be busy or closed.`
    : "";

    // All the checks passed, so show the free times
    showTimeSlots(date, barber);

}

// Find the full barber object for the chosen barber ID (or undefined)
function getSelectedBarber() {
    return barbers.find((barber) => barber.id === selected.barberId);
}


// When a date is picked, check it
dateInput.addEventListener("change", () => {
    selected.date = dateInput.value;
    updateDayInfo(selected.date, getSelectedBarber());
});

// Remember which time was chosen
document.querySelector("#time-slots").addEventListener("change", (e) => {
    selected.time = e.target.value;
});

// Start the page 
async function init() {
    [services, barbers] = await Promise.all([getServices(), getBarbers()]);

    //If either list is empty, the files didn't load (data.mjs returns [] on a failure)
    if (services.length === 0 || barberSummary.length === 0) {
        document.querySelector("#form-errors").textContent = 
            "Sorry, we couldn't load our services right now. Please Refresh the page or try again later.";
        return;   // nothing to book.  
    }

    renderServices();
    renderBarbers([], "choose a service first.");
    // blocks past dates in the picker
    dateInput.min = new Date().toLocaleDateString("en-CA");

    setupBookingForm({
        selected, 
        getService: (id) => services.find((s) => s.id === id),
        getBarber: getSelectedBarber,
        refreshSlots: showTimeSlots
    });

}

init();