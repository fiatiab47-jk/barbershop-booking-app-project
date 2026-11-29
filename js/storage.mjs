//Closures: days when the shop or a Barber is not working

// get all saved closures (or empty list if none exist yet)
export function getClosures() {
    return JSON.parse(localStorage.getItem("closures")) || [];
}

// Save a new closure
export function addClosure (date, barberId, reason) {
    const closures = getClosures();
    closures.push({
        id: crypto.randomUUID(),    // a unique id made by the browser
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
// shop, or for the barber the client chose. Return the closure or undefined
export function findClosure(date, barberId) {
    return getClosures().find((closure) =>
        closure.date === date && 
        (closure.barberId === "all" || closure.barberId === barberId)
    );
}