// Import headerfooter
import { loadHeaderfooter } from "./ui.mjs";
import ShopApi from "./ShopApi.mjs";
import { findClosure } from "./storage.mjs";
import { getHoursForDate } from "./data.mjs";

loadHeaderfooter(); //Inserts shared header and footer

const api = new  ShopApi(5.70, -o30, "GH");

// Check the chosen date for closures, holidays, and working hours
async function updateDayInfo(date, barber) {
    const message = document.querySelector("#holiday-message");
    const timeSlots = document.querySelector("time-slots");
    // Return if closure not found for this date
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
     
    const holiday = await api.findHoliday(date);
    // conditon ? value if true : value if false
        message.textContent = holiday ? 
        `Public holiday: ${holiday.name}. We may be busy or closed.`
    : "";
}
