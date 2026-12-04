// Saves and loads data in the browser's localStorage.


// Make a unique ID. crypto.randomUUID() only works on  secure pages (https 
// or localhost), so we fall back to a simple random ID when it is missing 
function makeId() {
    // uses modern built-in crypto.randomUUID(). The but last return is a fallback for 
    // browsers that don't have it. It builds an ID from two parts joined with +
    if (crypto.randomUUID)
        return crypto.randomUUID();

    // Date.now() gives the current time as a big number
    // toString(36) rewrites it using base 36, 
    // which uses digits 0-9 and letters a-z
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Bookings
export function getBookings() {
    return JSON.parse(localStorage.getItem("bookings")) || [];
}

// Save a new booking. booking is an object with customer's choices
export function saveBooking(booking) {
    const bookings = getBookings();
    const saved = ({ id: makeId(), ...booking });    // add a unique ID to the booking
    bookings.push(saved);
    localStorage.setItem("bookings", JSON.stringify(bookings));
    return saved;    // return it so the caller ca use its ID
}

// Remove a booking by its ID (keeps every booking except that one)
export function cancelBooking(id) {
    // filter() keeps every closure Except the one with this ID.
    const remaining = getBookings().filter((booking) => booking.id !== id);
    localStorage.setItem("bookings", JSON.stringify(remaining));
}


//Closures: days when the shop or a Barber is not working

// get all saved closures (or empty list if none exist yet)
export function getClosures() {
    return JSON.parse(localStorage.getItem("closures")) || [];
}

// Save a new closure
export function addClosure (date, barberId, reason) {
    const closures = getClosures();
    closures.push({
        id: makeId(),    // a unique id made by the browser
        date: date,
        barberId: barberId,     // all or one barbers's ID
        reason: reason
    });
    localStorage.setItem("closures", JSON.stringify(closures));
}

// Remove a closure by its ID.
export function removeClosure(id) {
    // filter() keeps every closure Except the one with this ID.
    const remaining = getClosures().filter((closure) => closure.id !== id);
    localStorage.setItem("closures", JSON.stringify(remaining));
}

// Find a closure for a date. It matches when the closure is for the whole
// shop, or for the barber the client choose. Return the closure or undefined
export function findClosure(date, barberId) {
    return getClosures().find((closure) =>
        closure.date === date && 
        (closure.barberId === "all" || closure.barberId === barberId)
    );
}