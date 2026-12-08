# Cut & Co Barbershop Booking App
A front-end web app where clients book a haircut online. They choose a service, a barber, a date, and a time, then get a confirmation and can view or cancel their bookings later. The app also checks public holidays and weather for the chosen days so clients know what to expect. 

I built it as my individual final project for WDD330. I am a barber, so I designed it around problems I have seen in a real shop; missed calls, double bookings, and long waits.

Live site:https://fiatiab47-jk.github.io/barbershop-booking-app-project/


## Features
- Choose a service from cards with photo, price, and duration
- Barber list filters to only to the barbers who offer the chosen service
- Date picker blocks past dates 
- Public holiday note for the chosen date
- Weather forecast cards for the chosen day and the next two days
- Time Slots built from each barber's working hours, including special Sundays hours, hiding times that are already booked, overlapping, or in the past
- Form validation Plus safety checks before saving
- Confirmation page that shows the saved booking
- My booking speech where clients can review and cancel bookings
- Staff Page where a barber can close the whole shop or one barber for a day, with a message clients can see when they try to book that day
- A shared header and footer loaded into every page, a hamburger menu on small screens, and a highlighted link for the current page
- Responsive layout with CSS animation 

## APIs used
- **Open-Meteo:**   Weather forecast for the shop's location
- **Nager.Date:**:  Public holidays for Ghana, shown as note on the booking page

## Technologies
• HTML5 and CSS3
• Vanilla JavaScript with ES modules
• fetch() with async/await and try/catch error handling
• ESLint for code quality
• localStorage for bookings and closures

## Run it locally
1. Clone the repository
git clone https://github.com/fiatiab47-/barbershop-booking-app-project.git
2. Open the folder in VSCode
3. Start it with the Live Server extension.A local server is needed because the app uses ES modules and load the header and footer with fetch().

## Notes and limitations
- Bookings and closures are saved in the browser's local storage, so they only exist on the device where they were made. A real version would use a database.
- The staff page has no login. A real version would need authentication so only barbers can add closures.
- The weather forecast is only available for about the next 16 days.
- The barbers and services in the data files are sample data.

## Author
Albert Fiati | WDD330 Final Project