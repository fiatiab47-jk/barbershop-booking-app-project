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

// Read a list from the localStorage. Returns [] is it is empty, blocked, or damaged.
const readList = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return [];
    }
}

/**
 * Write a list to the localStorage.
 * @param {string} key - The key under which to store the list.
 * @param {Array} list - The list to store.
 * @returns {boolean} True if the operation succeeded, false otherwise.
 */
const writeList = (key, list) => {
    try {
        localStorage.setItem(key, JSON.stringify(list));
        return true;
    } catch (error) {
        console.error(`Could not write ${key}:`, error);
        return false;
    }
} 
    

// Bookings
export function getBookings() { return readList("bookings"); }

// Save a new booking. booking is an object with customer's choices
// Note: This approach reads all bookings, appends the new one, and writes the entire list back.
// This is efficient for small datasets but may become slow with a large number of bookings.
export function saveBooking(booking) {
    const saved = { id: makeId(), ...booking };    // add a unique ID to the booking
    const ok = writeList("bookings", [...getBookings(), saved]);
    return ok ? saved : null;    // returns null if saving to storage failed
}

// Remove a booking by its ID (keeps every booking except that one)
export function cancelBooking(id) {
    // filter() keeps every booking except the one with this ID.
    const remaining = getBookings().filter((booking) => booking.id !== id);
    writeList("bookings", remaining);
}


//Closures: days when the shop or a Barber is not working

// get all saved closures (or empty list if none exist yet)
export function getClosures() { return readList("closures"); }

// Save a new closure
export function addClosure (date, barberId, reason) {
    writeList("closures", [...getClosures(), {id: makeId(), date, barberId, reason}]);
}

// Remove a closure by its ID.
export function removeClosure(id) {
    // filter() keeps every closure except the one with this ID.
    const remaining = getClosures().filter((closure) => closure.id !== id);
    writeList("closures", remaining);
}

// Find a closure for a date. It matches when the closure is for the whole
// shop, or for the barber the client chose. Return the closure or undefined
export function findClosure(date, barberId) {
    return getClosures().find((closure) =>
        closure.date === date && 
        (closure.barberId === "all" || closure.barberId === barberId)
    );
}