// load the shop's own JSON file and answers questions
// about working hours.

// Load the list of barbers from barbers.json
export async function getBarbers() {
    try {
        const response = await fetch("data/barbers.json");
        if (!response.ok)
            throw new Error(`File not found: ${response.status}`);
        return await response.json();  // an array of barber objects    
    } catch (error) {
        console.error("Couldn't load barbers:", error);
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
        console.error("Couldn't load services:", error);
        return [];
    }
}

// Day names in the same order JavaScript uses 
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Get a barber's hours for one date like "2026-12-06".
// Returns null if the barber does not work that day.
export function getHoursForDate(barber, dateString) {
    // T00:00:00; creates a date object at local midnight
    const dayName = DAY_NAMES[new Date(`${dateString}T00:00:00`).getDay()];

    if (!barber.workingDays.includes(dayName))
        return null;    // not a working day

    // Use the special hours for that day if the barber has them like "Sunday"
    // otherwise use the normal working hours
    return barber.hoursByDay?.[dayName] || barber.workingHours;

}

// Turn "09:30" into minutes after midnight (570), so we can do math with times
function toMinutes(time) { 
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

// Turn minutes back into text like "09:30"
function toTimeText(totalMinutes) {
    const hours = String(Math.floor(totalMinutes/60)).padStart(2, "0");
    const minutes = String(totalMinutes % 60).padStart(2, "0");
    return `${hours}:${minutes}`;
}

const SLOT_STEP = 30;   // a new start time every 30 minutes

//Returns a list of free start times like ["09:00", "09:30" ...]
// "bookings" = only this barber's bookings on this date 
export function getAvailableSlots(barber, date, durationMinutes, bookings) {
    const hours = getHoursForDate(barber, date);
    if (!hours) return [];  // the barber doesn't work this day

    const open = toMinutes(hours.start);
    const close = toMinutes(hours.end);

    // For today, hide times that have already passed
    const now = new Date();
    const isToday = date === now.toLocaleDateString("en-CA");
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const slots = [];
    // the service must finish before closing time, so the last start is close - duration
    for (let start = open; start + durationMinutes <= close; start += SLOT_STEP) {
        if (isToday && start <= nowMinutes) continue;   // skip past times
        const end = start + durationMinutes;

        // Two time ranges overlap when each starts before the other ends
        const clash = bookings.some((booking) => {
            const bookedStart = toMinutes(booking.time);
            const bookedEnd = bookedStart + booking.durationMinutes;
            return start < bookedEnd && end > bookedStart;
        });

        if (!clash) slots.push(toTimeText(start));

    }
    return slots;
}


