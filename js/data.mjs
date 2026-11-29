// load the shop's own JSON file and answers questiona 
// about working hours.

// Load the list of barbers form barbar.json
export async function getBarbers() {
    try {
        const response = await fetch("data/barbers.json");
        if (!response.ok)
            throw new Error(`File not found: ${response.status}`);
        return await response.json();  // an array of barber objects    
    } catch (error) {
        console.error("Couldn't not load barbers:", error);
        return [];
    }
}

// Load the list of services from services.json
export async function getServices() {
    try {
        const response = await fetch("data/services.json");
        if (!response.ok)
            throw new Error(`File not found: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("Couldn't not load services:", error);
        return [];
    }
}

// Day names in then same order JavaScript uses 
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Get a barber's hours for one date like "2026-12-06".
// Returns null if the barber does not work that day.
export function getHoursForDate(barber, dateString) {
    // T00:00:00; creates a date object at local midnight
    const dayName = DAY_NAMES[new Date(`${dateString}T00:00:00`).getDay()]

    if (!barber.workingDays.includes(dayName))
        return null;    // not a working day

    // Use the special hours for that day if the barber had them like "Sunday"
    // otherwise use the normal working hours
    return barber.hoursByDay?.[dayName] || barber.workingHours;


}


