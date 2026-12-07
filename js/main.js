// Import headerFooter
import { loadHeaderFooter } from "./ui.mjs";
import { getServices } from "./data.mjs";
import ShopApi from "./ShopApi.mjs";    // default

loadHeaderFooter(); //Inserts shared header and 
const popularBox = document.querySelector("#popular-services");

async function showPopularServices() {
    const services = await getServices();
    const popular = services.filter((service) => service.popular);

    if (popular.length === 0){
        popularBox.textContent ="Check back soon for our popular services." 
        return;
    }

    popularBox.innerHTML = popular.map((service) => `
        <article class="popular-card">
            <img src="${service.image}" alt="Sample of ${service.name}" width="400" height="300" loading="lazy">
            <h3>${service.name}</h3>
            <p>${service.currency}${service.price} | ${service.durationMinutes} min</p>
        </article>
    `).join("");
}
showPopularServices();


// Create one object with the shop's location and country
const api = new ShopApi(5.70, -0.30, "GH");

// Weather for current day and the next two days
api.getWeather("2026-11-28").then((days) => console.log("Weather:", days));

// holidays for this year
api.getHolidays("2026").then((dates) => console.log("Weather:", dates));

// Is the day a holiday
api.findHoliday("2026-12-25").then((holiday) => console.log("Holiday:", holiday));


