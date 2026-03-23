document.addEventListener('DOMContentLoaded', () => {
    const raceNameElement = document.getElementById('race-name');
    const driversTableBody = document.querySelector('#drivers-table tbody');
    const paddockMessageElement = document.getElementById('paddock-message');
    paddockMessageElement.textContent = ''; 
    const socket = io();
    let currentRaceId = null;
    socket.emit('request-next-race');
   
    // Helper function to update drivers table
    function updateDriversTable(drivers, cars) {
        driversTableBody.innerHTML = ''; 
        if (!Array.isArray(drivers) || drivers.length === 0) {
            return;
        }
        drivers.forEach((driver, index) => {
            const row = document.createElement('tr');
            const driverCell = document.createElement('td');
            const carCell = document.createElement('td');

            driverCell.textContent = driver ?? 'Unknown Driver';
            carCell.textContent = cars?.[index] ?? 'Unknown Car'; 

            row.appendChild(driverCell);
            row.appendChild(carCell);
            driversTableBody.appendChild(row);
        });
    }

    // Session handler for updates
    function updateSessionUI(data) {
        if (!data || (!data.raceId && !data.id)) { 
            raceNameElement.textContent = 'No upcoming races.';
            updateDriversTable([], []);
            if (paddockMessageElement) paddockMessageElement.textContent = '';
            return;
        }
        const raceId = data.raceId || data.id;
        currentRaceId = raceId;
        raceNameElement.textContent = `Race: ${raceId}`;
        updateDriversTable(data.drivers || [], data.cars || []);
        setTimeout(() => {
            if (paddockMessageElement && data.hasOwnProperty('paddockMessage')) {
                paddockMessageElement.textContent = data.paddockMessage || '';
            }
        }, 100);
    }    

    // Event listener for when a race starts and clear paddock message
    socket.on('race-started', (data) => {  
    
        if (paddockMessageElement) {
            paddockMessageElement.textContent = ''; 
        }
    
        if (currentRaceId !== data.raceId) {
            socket.emit('next-session-nr');
        }
    });
    
    // Listen for when a race ends and display the paddock message
    socket.on('end-race', (data) => {  
        if (paddockMessageElement && data?.message) {
            paddockMessageElement.textContent = data.message;
        }
    });
 
   // Move to next race if the current was deleted
    socket.on('race-deleted', (data) => {
        if (currentRaceId === data.raceId) {
            socket.emit('next-session-nr');
        }
    });
    
    // Listen for first race and update race information
    socket.on('first-race', (data) => {
        updateSessionUI(data);
        if (paddockMessageElement && data?.paddockMessage) {
            paddockMessageElement.textContent = data.paddockMessage;
        }
        if (currentRaceId !== data.raceId) {
            socket.emit('next-session-nr');
        }
    });

    // Receptionist updates next race UI
    socket.on('receptionist-update', (data) => {
        if (!data.raceId || !data.drivers) {
            return;
        }
        updateSessionUI({ raceId: data.raceId, drivers: data.drivers, cars: data.cars || [] });
        window.location.reload();
    });

    // Listen for next session updates and update race information
    socket.on('next-session-nr', (data) => {
        if (!data || !data.raceId || !data.drivers) {
            return;
        }   
        updateSessionUI({ 
            raceId: data.raceId, 
            drivers: data.drivers, 
            cars: data.cars || [],
            paddockMessage: data.paddockMessage
        });
    });
    socket.on('refresh-page', () => {
        window.location.reload();
    });
    
    // Handle case where no more races are available
    socket.on('no-more-races', () => {
        updateSessionUI(null);
        paddockMessageElement.textContent = ''; 
    });
});
