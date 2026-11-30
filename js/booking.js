// Import headerfooter
import { loadHeaderfooter } from "./ui.mjs";
import ShopApi from "./ShopApi.mjs";
import { findClosure } from "./storage.mjs";
import { getHoursForDate, getBarbers, getServices } from "./data.mjs";

loadHeaderfooter(); //Inserts shared header and footer

const api = new  ShopApi(5.70, -0.30, "GH");
const serviceBox = document.querySelector("#service-options");
const barberBox = document.querySelector("#barber-options");

// The dropdowns and their titles from booking.html
const serviceDropdown = document.querySelector("#service-dropdown");
const serviceSummary = document.querySelector("#service-summary");
const barberDropdown = document.querySelector("#barber-dropdown");
const barberSummary = document.querySelector("#barber-summary");

// Filled from .json files
let services = [];
let barbers = [];

// What the client has chosen so far
const selected = {serviceId: null, barberId: null, date: null, time:null};

// services and barbers (current card)
// One template for every service
function serviceTemplate(service) {
    return `
        <label class="option-card">
            <input type="radio" name="service" value="${service.id}" required>
            <!-- condition ? value if true : value if false -->
            <span class="option-name">${service.name}${service.popular ? " (Popular)" : ""}</span>
            <span>${service.currency} ${service.price} | ${service.durationMinutes} min</span>
            <span>${service.description}</span>
        </label>`;
}

// One template for every service
function barberTemplate(barber) {
    return `
        <label class="option-card">
            <input type="radio" name="barber" value="${barber.id}" required>
            <img src="${barber.photo}" alt="" width="80" height="80">
            <span class="option-name">${barber.name}</span>
            <span>${barber.title} | ${barber.experienceYears} years| ${barber.rating} rating</span>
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
    const matches = barbers.filter((barber) => barber.services.includes(selected.serviceId));
    renderBarbers(matches, "Sorry, no barber is avialable for this service yet.");
    renderBarbers.open = true;
});

// Remember which barber was chosen
barberBox.addEventListener("change", (e) => {
    selected.barberId = e.target.value;

    const chosen = barbers.find((barber) => barber.id === selected.barberId);
    barberSummary.textContent = `Barber: ${chosen.name}`;
    barberDropdown.open = false;
});


// Check the chosen date for closures, holidays, and working hours
async function updateDayInfo(date, barber) {
    const message = document.querySelector("#holiday-message");
    const timeSlots = document.querySelector("#time-slots");

    // Nothing to check without a date
    if (!date) return;

    // - A closure blocks the day completely: show the message, hide the slots
    const closure = findClosure(date, barber?.id);  // barber may not be chosen yet
    if (closure){
        // Show apology message on the bookings
        //  page if closure is found for a date and a barber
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
    // conditon ? value if true : value if false
        message.textContent = holiday ? 
        `Public holiday: ${holiday.name}. We may be busy or closed.`
    : "";

}

// Start the page 
async function init() {
    [services, barbers] = await Promise.all([getServices(), getBarbers()]);
    renderServices();
    renderBarbers([], "chooose a service fisrt.")

    // Temporary check: compare the chosen ID with every barber's list
    // console.log("Chosen service ID:", selected.serviceId);
    // console.log(barbers.map((barber) => [barber.name, barber.services]));
}
init();