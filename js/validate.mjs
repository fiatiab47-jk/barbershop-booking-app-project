const NAME_PATTERN = /^\p{L}+( \p{L}+)*$/u;

//Checks what the browser can't; the choices made in the dropdown an time slots.
//Returns a list of friendly messages; an empty list means everything is OK.
export function validateBooking(selected, name, phone) {
    const errors = [];

    if (!selected.serviceId) errors.push("Please choose a service.");    
    if (!selected.barberId) errors.push("Please choose a barber.");    
    if (!selected.date) errors.push("Please choose a date.");    
    if (!selected.time) errors.push("Please choose a time.");    
    if (name.trim().length < 2) errors.push("Please enter your name."); 

    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 50 || !NAME_PATTERN.test(cleanName)) {
        errors.push("Please enter your name using letters and a space between names only.")
    }

    // The phone must be 9-15 digits or spaces, with an optional + at the start.
    if (!/^\+?[0-9]{9,15}$/.test(phone.trim())) {
        errors.push("Please enter a valid phone number, like 0250000000.");
    }
    
    return errors;
}

