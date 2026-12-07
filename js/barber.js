import { loadHeaderFooter } from "./ui.mjs";
import { getBarbers } from "./data.mjs";
import { addClosure, getClosures, removeClosure } from "./storage.mjs";

loadHeaderFooter();     // share header and footer

// Find the page elements once, so we can reuse them
const form = document.querySelector("#closure-form");
const dateInput = document.querySelector("#closure-date");
const barberSelect = document.querySelector("#closure-barber");
const reasonInput = document.querySelector("#closure-reason");
const message = document.querySelector("#closure-message");
const list = document.querySelector("#closure-list");

let barbers = [];   // filled in when the page starts

// Today's date as in the user's own time zone
function todayString() {
    // the "en-CA" format is YYY-MM-DD
    return new Date().toLocaleDateString("en-CA");
}

// Show the name for a closure; whole shop or the barber's name
function closedWho(barberId) {
    if (barberId === "all") return "Whole shop";
    const barber =  barbers.find((b) => b.id === barberId);
    return barber? barber.name : "Unknown barber";
}

// Add one <option> per barber to the dropdown
function fillBarberOptions() {
    barbers.forEach((barber) => {
        const option = document.createElement("option");
        option.value = barber.id;
        option.textContent = barber.name;
        barberSelect.appendChild(option);
    });
}

// Draw the list of saved closures, earliest date first
function renderClosures() {
    list.innerHTML = "";    // Clear old list

    const closures = getClosures().sort((a, b) => a.date.localeCompare(b.date));

    if (closures.length === 0){
        list.innerHTML = "<li>No closures saved.</li>";
        return;
    }

    closures.forEach((closure) => {
        const item = document.createElement("li");
        // textContent keeps anything in the reason form beng treated as HTML.
        item.textContent =` ${closure.date} | ${closedWho(closure.barberId)} | ${closure.reason}.` 

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        // remember which closure this button removes
        removeButton.dataset.id = closure.id;

        item.appendChild(removeButton);
        list.appendChild(item);
    });
    
}


// When the form is submitted, validate and save the closure
form.addEventListener("submit", (event) => {
    // stop the page form reloading 
    event.preventDefault();

    const date = dateInput.value;
    if (!date || date < todayString()) {
        message.textContent = "Please choose today or a future date.";
        return;
    }

    // if the barber leaves the message empty, use a default one
    const reason = reasonInput.value.trim() || 
        "We are closed for today. Sorry for the inconvenience."

    addClosure(date, barberSelect.value, reason);
    
    form.reset();   // clear the form
    message.textContent = "closure saved."
    renderClosures();
});


// One listener on the list handles every Remove button  
list.addEventListener("click", (event) => {
    // only the Remove buttons have a data-id
    const id = event.target.dataset.id;

    if (!id) return;

    removeClosure(id);
    renderClosures();
});

// Start the page: load the barber's, then draw everything
async function init()  {
    barbers = await getBarbers();
    fillBarberOptions();
    // the date picker blocks past days
    dateInput.min = todayString();
    renderClosures();
}

init();

