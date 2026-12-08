// Fetch an HTML file and put its content inside the 
// element that matches the selector
async function loadPartial(url, selector) {
    const response = await fetch(url);     // request the partial file

    if (!response.ok) {
        console.error(`Could not load ${url}: ${response.status}`);
        return;
    }

    const html = await response.text();    // read it as plain text
    document.querySelector(selector).innerHTML = html;      //insert it into the page
}

// Load the shared header and footer into every page
export async function loadHeaderFooter() {
    // import.meta.url is the address of ui.mjs (inside /js/
    // "../partials/...") goes up from the /js/ to the project root, then into /partials/
    const headerURL = new URL("../partials/header.html", import.meta.url);
    const footerURL = new URL("../partials/footer.html", import.meta.url);

    await  loadPartial(headerURL, "#site-header");
    await  loadPartial(footerURL, "#site-footer");

    highlightCurrentPage();
    // The footer exist now, so we can now fill in the dates
    setFooterDates();
    setUpHamburger();       // the header exists now, the button can be found
}

// Open and close the mobile menu when the hamburger is clicked 
function setUpHamburger() { 
    const button = document.querySelector(".hamburger");
    const nav = document.querySelector(".nav-links");

    button.addEventListener('click', ()=>{
        const isOpen = nav.classList.toggle("open"); //Add or remove the "open" class
        button.setAttribute("aria-expanded", isOpen); //tells screen readers the state

        // Scroll nav to the top when opening on small screen
        if (isOpen) {
            // Smoothly scroll the whole page to the top
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

    });
}


// Turn Open-Meteo's weather code number into words 
export function describeWeather(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code === 45 || code === 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95) return "Thunderstorm";
    return "Cloudy";    // used for any code we don't list
}

// Draw one weather card per day. The day the customer picked gets a highlight.
export function renderWeatherCards(days, selectedDate, container) {
    if (days.length === 0) {
        // No forecast available, so show nothing
        container.innerHTML = `<p class="weather-note">Weather forecast isn't available for this date right now.</p>`;
        return;
    }

    container.innerHTML = days.map((day) => {
    // "2026-11-28" becomes something like "Sat, 28 Nov" 
        const label = new Date(`${day.date}T00:00:00`).toLocaleDateString("en-GB", {
            weekday: "short", day:"numeric", month:"short"
        });

        return `
            <div class="weather-card ${day.date === selectedDate ? "selected-day" : ""}">
                <h3>${label}</h3>
                <p>${describeWeather(day.weatherCode)}</p>
                <p>Max ${Math.round(day.tempMax)}° / Min ${Math.round(day.tempMin)}°C </p>
                <p>Rain Possibility: ${day.rainChance}%</p>
            </div>`;
    }).join("");
}

// Highlight the nav link for the page the user is on
function highlightCurrentPage() {
    // get the file name from address, like "booking.html"
    // if the address ends with "/", use "index.html"
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const links = document.querySelectorAll(".nav-links a");

    links.forEach(link => {
        // get the file name from this link's href
        const linkPage = link.getAttribute("href").split("/").pop();

        if (linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page") //tells screen readers too
        }
    });
}

export function renderTimeSlots(slots, container, emptyMessage) {
    if (slots.length === 0) {
        container.innerHTML = `<p>${emptyMessage}</p>`;
        return;
    }

    container.innerHTML = slots.map((time, index) => `
        <label class="time-slot" style="--i:${index}">
            <input type="radio" name="time" value="${time}">
            <span>${time}</span>
        </label>
    `).join("");
}

// Fill in the current year and date this page was  last modified.
function setFooterDates() {
    document.querySelector("#currentYear").textContent = new Date().getFullYear();
    document.querySelector("#last-modified").textContent = document.lastModified;
}