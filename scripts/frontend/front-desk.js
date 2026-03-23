document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-race-form');
    const registeredRacesContainer = document.getElementById('registered-races');
    const defaultCars = ["Car 1", "Car 2", "Car 3", "Car 4", "Car 5", "Car 6", "Car 7", "Car 8"];
    const socket = io(); 

    // Race registering
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const raceId = null; 
        const drivers = [];
        const cars = [];
        for (let i = 1; i <= 8; i++) {
        const driver = document.getElementById(`driver-car${i}`).value.trim();
        const car = document.getElementById(`car-car${i}`).value.trim();
            if (driver) {
                drivers.push(driver);
                cars.push(car || defaultCars[i - 1]);
            }
        }
            if (drivers.length === 0) {
                alert('You must add at least one driver.');
                return;
            }
            if (drivers.length > 8) {
                alert('You can only add up to 8 drivers.');
                return;
            }
            socket.emit('register-race', { raceId, drivers, cars });
            socket.emit('refresh-page');
            socket.on('race-registered', (data) => {
                if (data.message === 'Race added successfully') {
                    registerForm.reset();
                    addRegisteredRace(data.race.status, data.race.id);
                } else {
                    alert('Failed to register race due to an unknown error.');
                }
            });
            socket.once('error', (error) => {
                alert(error.message || 'An error occurred while registering the race.');
            });        
        });    
    
        for (let i = 1; i <= 8; i++) {
            const driverField = document.getElementById(`driver-car${i}`);
            const carField = document.getElementById(`car-car${i}`);
            driverField.addEventListener('input', () => {
                if (driverField.value.trim() && !carField.value.trim()) {
                    carField.value = defaultCars[i - 1];
                }
                if (!driverField.value.trim()) {
                    carField.value = '';
                }
        });
    }
    
    // Add races to the list
    function addRegisteredRace(status, raceId) {
        const displayStatus = status ?? 'Upcoming';
        const existingRaceEntries = Array.from(registeredRacesContainer.children).map(
            (child) => child.dataset.entry
        );
        if (existingRaceEntries.includes(`Race ${raceId}`)) return;
        const raceBox = document.createElement('div');
        raceBox.classList.add('race-entry');
        raceBox.dataset.entry = `Race ${raceId}`;
        raceBox.innerHTML = `
            <span>Race: ${raceId} (${displayStatus})</span>
            <button class="edit-race" data-id="${raceId}">✏️ Edit</button>
            <button class="delete-race" data-id="${raceId}">❌ Delete</button>
        `;
        registeredRacesContainer.appendChild(raceBox);
        raceBox.querySelector('.edit-race').addEventListener('click', () => editRace(raceId));
        raceBox.querySelector('.delete-race').addEventListener('click', () => deleteRace(raceId));
    }

    // Function to edit registered races
    function editRace(raceId) {
        const newDrivers = prompt("Enter new driver names (comma separated):");
        if (!newDrivers) {
            return;
        }
        const newDriversArray = newDrivers.split(',').map(d => d.trim());
        socket.emit('edit-race', { raceId, drivers: newDriversArray });
    }
    
    // Function to delete registered races
    function deleteRace(raceId) {
        socket.emit('delete-race', raceId);
    }
    
    // Race list update on page refresh
    socket.on('race-list', (races) => {
        registeredRacesContainer.innerHTML = '';
        races.forEach(race => {
            if (race.status === 'upcoming') {
                addRegisteredRace(race.status, race.id);
            }
        });        
    });

    // Receive race remove from server when race is started
    socket.on('receptionist-update', (data) => {
        const { raceId, action } = data;
    
        if (!raceId) {
            return;
        }
        if (action === "remove") {
            Array.from(registeredRacesContainer.children).forEach((child) => {
                if (child.dataset.entry.includes(`Race ${raceId}`)) {
                    child.remove();
                }
            });
        }
    });
    
    // Receive session update
    socket.on('session-update', (newRace) => {
        if (!newRace.raceId) {
            return;
        }
        addRegisteredRace(newRace.status, newRace.raceId);
    });    
});
