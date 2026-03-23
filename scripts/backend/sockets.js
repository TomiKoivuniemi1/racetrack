const { getNextRaceNumber, startRaceSession, updateRaceMode, finishRaceSession, endRaceSession,
    lapTimesStore, emitNextSession, editRace, deleteRace, startRaceTimer, resetRaceTimer, 
    getLastFlagState, getRemainingTime } = require('./race-sessions');
    let lastLeaderboard = [];
    let lastRaceStatus = "No active race available.";
    let lastFlagState = "Loading";

const initSockets = (io, raceSessions, currentSessionIndex) => {
    io.on('connection', (socket) => {
        const activeRaces = raceSessions.filter(race => race.status !== 'ended');
        if (activeRaces.length > 0 && raceSessions[currentSessionIndex]) {
            const currentRace = raceSessions[currentSessionIndex];
    
            if (currentRace.status === 'upcoming') {
                socket.emit('current-session', currentRace);
            } else {
                socket.emit('no-more-races');
            }
            socket.emit('edit-race', {
                raceId: currentRace.id,
                drivers: currentRace.drivers,
                cars: currentRace.cars,
            });
            socket.emit('delete-race', {
                raceId: currentRace.id
            });
            socket.emit('timer-update', getRemainingTime());
            socket.emit('race-list', raceSessions);
            socket.emit('session-update', currentRace);
        } 
        
    // Handle login for different roles
    socket.on('login', (accessKey) => {
            const keys = {
                    [process.env.ACCESS_KEY_RECEPTIONIST]: 'Receptionist',
                    [process.env.ACCESS_KEY_SAFETY_OFFICIAL]: 'Safety Official',
                    [process.env.ACCESS_KEY_LAP_LINE_OBSERVER]: 'Lap-line Observer',
                    [process.env.ACCESS_KEY_FLAG_BEARER]: 'Flag Bearer',
            };
            
            const role = keys[accessKey];
            if (!role) {
                // 500ms delay for incorrect access keys
                setTimeout(() => {
                    io.emit('login-error', { message: 'Invalid access key.' });
                }, 500);
            } else {
                    io.emit('login-success', { role });
            }
    });            

    // Handle race registration
    socket.on('register-race', ({ raceId, drivers, cars }) => {
        if (!Array.isArray(drivers) || drivers.length === 0) {
            socket.emit('error', { message: 'At least one driver is required.' });
            return;
        }
        const uniqueDrivers = new Set(drivers);
        if (uniqueDrivers.size !== drivers.length) {
            socket.emit('error', { message: 'Driver names must be unique within the same race.' });
            return;
        }
        const assignedRaceId = raceId ?? getNextRaceNumber();
        const defaultCars = ["Car 1", "Car 2", "Car 3", "Car 4", "Car 5", "Car 6", "Car 7", "Car 8"];
        const assignedCars = cars?.length ? cars : drivers.map((_, index) => defaultCars[index]);
        const newRace = {
            id: assignedRaceId,
            name: `Race ${assignedRaceId}`,
            drivers,
            cars: assignedCars,
            paddockMessage: "🚗💨 Proceed to the paddock!",
            status: "upcoming",
        };
        raceSessions.push(newRace);
    
        if (currentSessionIndex === -1 || raceSessions[currentSessionIndex].status === 'finished') {
        currentSessionIndex = raceSessions.length - 1;
        }
        io.emit('current-session', raceSessions[currentSessionIndex]);
        io.emit('session-update', {
            raceId: newRace.id,
            drivers: newRace.drivers,
            cars: newRace.cars,
        });
        io.emit('receptionist-update', { raceId: newRace.id, action: 'update' });
        if (raceSessions.length === 1) {
            io.emit('current-session', newRace);
            io.emit('race-registered', { message: 'Race added successfully', race: newRace });

            io.emit('first-race', { 
                raceId: newRace.id,
                drivers: newRace.drivers,
                cars: newRace.cars,
                paddockMessage: "🚗💨 Proceed to the paddock!"
            });
        }
        if (currentSessionIndex === -1 || raceSessions.length === 1) {
            currentSessionIndex = raceSessions.length - 1;
        }
        io.emit('race-list', raceSessions);
        io.emit('session-update', newRace);
        io.emit('current-session', raceSessions[currentSessionIndex]);
        if (currentSessionIndex >= raceSessions.length) {
            currentSessionIndex = raceSessions.length - 1;
        }
        io.emit('current-session', {
            raceId: raceSessions[currentSessionIndex].id,
            drivers: raceSessions[currentSessionIndex].drivers,
            cars: raceSessions[currentSessionIndex].cars,
            status: raceSessions[currentSessionIndex].status,
        });
        if (raceSessions.length > 1) {
            io.emit('upcoming-session-update', newRace);
        }
    });

    // Get the current race session
    socket.on('current-session', () => {
        if (raceSessions.length === 0 || !raceSessions[currentSessionIndex]) {
            io.emit('no-more-races');
            return;
        }
        const activeRace = raceSessions[currentSessionIndex];
        io.emit('current-session', {
            raceId: activeRace.id,
            drivers: activeRace.drivers,
            cars: activeRace.cars,
            status: activeRace.status
        });
    });    

    socket.on('delete-race', (raceId) => {
        deleteRace(raceId, io, raceSessions, currentSessionIndex);
    });    

    // Handle starting a race
    socket.on('start-race', () => {
        if (raceSessions.length === 0) {
            io.emit('error', { message: 'No race sessions available to start.' });
            return;
        }
    
        resetRaceTimer();
        startRaceSession(io, raceSessions, currentSessionIndex, 'Safe'); 
        startRaceTimer(io, raceSessions, currentSessionIndex);
    
        const currentRace = raceSessions[currentSessionIndex];
        io.emit('current-session', {
            raceId: currentRace.id,
            drivers: currentRace.drivers,
            cars: currentRace.cars,
        });

        io.emit('receptionist-update', { raceId: currentRace.id, action: 'remove' });

        let nextIndex = currentSessionIndex + 1;  
        while (nextIndex < raceSessions.length && raceSessions[nextIndex].status !== 'upcoming') {
        nextIndex++;
        }

        if (nextIndex < raceSessions.length) { 
            const nextRace = raceSessions[nextIndex];
        io.emit('next-session-nr', {
            raceId: nextRace.id,
            drivers: nextRace.drivers,
            cars: nextRace.cars,
        });
        } else {
            io.emit('no-more-races');
        }
    });

    // Handle race started event
    socket.on('race-started', () => {
    const currentRace = raceSessions[currentSessionIndex];

    if (currentRace) {
        if (currentSessionIndex > 0) {
            const previousRace = raceSessions[currentSessionIndex - 1];
            delete lapTimesStore[previousRace.id];
        }

        lapTimesStore[currentRace.id] = [];
        currentRace.status = 'in-progress';

        const initialLeaderboard = currentRace.drivers.map((driver, index) => ({
            carNumber: index + 1,
            driver,
            fastestLap: null,
            currentLap: 0 
        }));

        lastLeaderboard = initialLeaderboard;
        lastRaceStatus = `Current Race: ${currentRace.name || 'Unknown'}`;

        io.emit('race-started', {
            raceId: currentRace.id,
            drivers: currentRace.drivers,
            cars: currentRace.cars,
        });

        io.emit('leaderboard-update', initialLeaderboard);
        io.emit('race-status-update', { message: lastRaceStatus });
    }
    });

    // Handle updating race mode
    socket.on('update-mode', (mode) => {
        updateRaceMode(mode, io, raceSessions, currentSessionIndex);
    });

    socket.on('finish-race', () => {
        finishRaceSession(io, raceSessions, currentSessionIndex);
        resetRaceTimer(); 
        io.emit('timer-update', 0);
        io.emit('flag-updated', { mode: 'Finish' });
        io.emit('race-finished-status', { raceId: raceSessions[currentSessionIndex].id });
    });
    
     // Client requests timer update
    socket.on('request-timer', () => {
         const currentTime = getRemainingTime();
        io.emit('timer-update', currentTime);
    });
        
    // Handle lap time recording
    socket.on('lap-time', (data) => {
        const { carNumber, driver, lapTime } = data;
        const currentRace = raceSessions[currentSessionIndex];
        if (!currentRace) return;
    
        // Ensure lapTimesStore exists for this race
        if (!lapTimesStore[currentRace.id]) {
            lapTimesStore[currentRace.id] = []; 
        }
    
        // Store the new lap time
        lapTimesStore[currentRace.id].push({ carNumber, driver, lapTime });
    
        // Send update to all clients
        io.emit('lap-times-update', lapTimesStore[currentRace.id]); 
    });
    
    // Handle race end
    socket.on('end-race', () => {
        const currentRace = raceSessions[currentSessionIndex];
        if (!currentRace) return;
        io.emit('end-race', { message: "🚗💨 Proceed to the paddock!" });
        if (currentSessionIndex < raceSessions.length - 1) {
            currentSessionIndex = emitNextSession(io, currentSessionIndex, raceSessions);
        } else {
            io.emit('no-more-races');
        }
    });
    
    // Handle leaderboard request
    socket.on('request-leaderboard', () => {
    const currentRace = raceSessions[currentSessionIndex];

    if (!currentRace) {
        socket.emit('error', { message: 'No active race available.' });
        return;
    }

    const raceId = currentRace.id;
    const lapTimes = lapTimesStore[raceId] || [];

    // Generate the latest leaderboard dynamically
    const leaderboard = currentRace.drivers.map((driver, index) => {
        const carNumber = index + 1;
        const driverLaps = lapTimes.filter((lap) => lap.carNumber === carNumber);
        const fastestLap = driverLaps.length > 0
            ? Math.min(...driverLaps.map((lap) => parseFloat(lap.lapTime)))
            : null;
        return {
            carNumber,
            driver,
            fastestLap,
            currentLap: driverLaps.length || 0
        };
    });

    //  Update the stored leaderboard so it persists across refreshes
    lastLeaderboard = leaderboard;
    lastRaceStatus = `Current Race: ${currentRace.name || 'Unknown'}`;

    //  Send latest leaderboard and status to the requesting client
    socket.emit('leaderboard-update', leaderboard);
    socket.emit('race-status-update', { message: lastRaceStatus });
    });

    //  Listen for leaderboard updates and store them
    socket.on('leaderboard-update', (cars) => {
    lastLeaderboard = cars; // 🛠 Store latest leaderboard
    io.emit('leaderboard-update', cars);
    });

    //  Store and send lap time updates
    socket.on('lap-times-update', (lapTimes) => {
    io.emit('lap-times-update', lapTimes);
    });

    //  Store and send race finish status
    socket.on('race-finished-status', (data) => {
    lastRaceStatus = data.message || "Race finished!";
    io.emit('race-finished-status', data);
    });
    
    // Handle moving to the next race session
    socket.on('next-session', (data) => {
        if (!data || !data.raceId) {
            raceNameElement.textContent = 'No more races registered. Please register new races.';
            return;
        }
        if (currentRaceStatus === 'finished') {
            return;
        }
        currentRaceSet = false; 
        currentRaceStatus = 'upcoming';
    
        raceNameElement.textContent = `Race: ${data.raceId} (upcoming)`;
    });
    
    // Handle editing race
    socket.on('edit-race', ({ raceId, drivers }) => {
        const race = raceSessions.find(r => r.id === raceId);
        if (!race || race.status !== 'upcoming') {
            return;
        }
    
        race.drivers = drivers;
    
        io.emit('receptionist-update', { raceId, drivers: race.drivers, cars: race.cars || [] });
    });    
    
    // Handle deleting race
    socket.on('delete-race', (raceId) => {
        raceSessions = raceSessions.filter(r => r.id !== raceId);
        io.emit('receptionist-update', { raceId, action: 'remove' });
    });    
    
    socket.emit('flag-updated', { mode: lastFlagState });

    // Handle flag update
    socket.on('flag-updated', (data) => {
        if (data && data.mode) {
            lastFlagState = data.mode;
            io.emit('flag-updated', data);
        }
    });

    // Send the last known flag when a client requests it
    socket.on('request-flag-status', () => {
        if (lastFlagState) {
            socket.emit('flag-updated', { mode: lastFlagState });
        }
    });

    // Handle timer updates
    socket.on('timer-update', (remainingTime) => {
        io.emit('timer-update', remainingTime); 
    });

    // MEGA SUPER SOCKET TO FIX THE NEXT RACE ISSUE
    socket.on('request-next-race', () => {
        if (raceSessions.length === 0) {
            socket.emit('no-more-races');
            return;
        }
    
        const firstRaceCondition = raceSessions.length === 1 || 
            !raceSessions.some(r => r.status === 'upcoming' || r.status === 'in-progress');
    
        if (firstRaceCondition) {
            // If it's the first race or the first after all others finished
            const firstRace = raceSessions.find(r => r.status === 'upcoming');
            if (firstRace) {
                socket.emit('first-race', {
                    raceId: firstRace.id,
                    drivers: firstRace.drivers,
                    cars: firstRace.cars,
                    paddockMessage: "🚗💨 Proceed to the paddock!"
                });
            }
        } else {
            // Otherwise, send the next upcoming race
            const nextRace = raceSessions.find(r => r.status === 'upcoming');
            if (nextRace) {
                socket.emit('next-session-nr', {
                    raceId: nextRace.id,
                    drivers: nextRace.drivers,
                    cars: nextRace.cars,
                });
            } else {
                socket.emit('no-more-races');
            }
        }
    });
    
    // Ensuring lap times stay on page refresh
    socket.on('request-lap-times', () => {
        const currentRace = raceSessions[currentSessionIndex];
        if (!currentRace) return;
        const raceId = currentRace.id;
        const lapTimes = lapTimesStore[raceId] || [];
        io.emit('lap-times-update', lapTimes);
        });
        socket.on('refresh-page', () => {
        socket.broadcast.emit('refresh-page'); 
        });
        socket.on('disconnect', () => {
        });    
    }); 
};

module.exports = { initSockets };
