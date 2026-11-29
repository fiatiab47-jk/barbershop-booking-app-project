// Import headerfooter
import { loadHeaderfooter } from "./ui.mjs";
import { findClosure } from "./storage.mjs";

loadHeaderfooter(); //Inserts shared header and footer


// Show a closure message and stop the booking if the day is closed
function checkClosure(date, barberId ) {
    const message = document.querySelector("#holiday-message");
    const closure = findClosure(date, barberId);

    if (closure){
        // Show apology message on the bookings
        //  page if closure is found for a date and a barber
        message.textContent = closure.reason;
        return true;    // the caller hides the time slot
        
    }   
    // means no closure the barber is available, 
    // shop is open not closed carry on with booking.
    return false;
}
