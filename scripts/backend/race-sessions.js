let lapTimesStore = {};
let raceIdCounter = 1;
let raceTimer = null;
let remainingTime = process.env.NODE_ENV === 'development' ? 60 : 600;
let lastFlagState = "Loading";

// Race timer start and reset
const startRaceTimer = (io, raceSessions, currentSessionIndex) => {
    if (raceTimer) clearInterval(raceTimer);

    const currentRace = raceSessions[currentSessionIndex];
    if (!currentRace || currentRace.status !== 'in-progress') {
        return;
    }

    raceTimer = setInterval(() => {
        if (remainingTime <= 0) {
            clearInterval(raceTimer);
            currentRace.status = 'finished';
            io.emit('timer-update', 0);
            io.emit('race-finished-status', { raceId: currentRace.id });
            io.emit('show-end-race-button', { raceId: currentRace.id });

        } else {
            remainingTime--;
            io.emit('timer-update', remainingTime);
        }
    }, 1000); // updates every 1000ms = 1sec
};

const resetRaceTimer = () => {
    if (raceTimer) clearInterval(raceTimer);
    remainingTime = process.env.NODE_ENV === 'development' ? 60 : 600;
};

// Increment raceIdCounter and return the previous value
const getNextRaceNumber = () => raceIdCounter++;

// Start race session and notify clients
const startRaceSession = (io, raceSessions, currentSessionIndex, mode = 'Safe') => {
    if (!raceSessions[currentSessionIndex]) return;
    const currentRace = raceSessions[currentSessionIndex];
    if (currentRace.status === 'in-progress') {
        return;
    }
    if (currentRace.status !== 'upcoming') {
        return;
    }
    currentRace.status = 'in-progress';
    io.emit('race-started', {
        raceId: currentRace.id,
        drivers: currentRace.drivers,
        cars: currentRace.cars,
    });
    io.emit('flag-updated', { mode });
    io.emit('receptionist-update', { raceId: currentRace.id, action: 'remove' });
};

// Finish race session and notify clients
const finishRaceSession = (io, raceSessions, currentSessionIndex) => {
    const finishedRace = raceSessions[currentSessionIndex];
    if (!finishedRace || finishedRace.status !== 'in-progress') {
        return currentSessionIndex;
    }
    finishedRace.status = 'finished';
    io.emit('show-end-race-button', { raceId: finishedRace.id });
    io.emit('race-finished-status', { raceId: finishedRace.id });
    resetRaceTimer();
    io.emit('request-next-session');
    return currentSessionIndex; 
};

// Add race editing and deleting
const editRace = (raceId, updatedData, io, raceSessions) => {
    const race = raceSessions.find(r => r.id === raceId && r.status === 'upcoming');
    if (race) {
        race.drivers = updatedData.drivers;
        race.cars = updatedData.cars;
        io.emit('receptionist-update', { raceId, drivers: race.drivers, cars: race.cars, action: 'update' });
        // notify nextracescreen
        io.emit('next-session', {
            raceId: race.id,
            drivers: race.drivers,
            cars: race.cars,
        });
    }
};
const deleteRace = (raceId, io, raceSessions, currentSessionIndex) => {
    const index = raceSessions.findIndex(r => r.id === raceId && r.status === 'upcoming');
    if (index !== -1) {
        const deletedRace = raceSessions[index]; // Store the race before deleting it
        raceSessions.splice(index, 1); // Remove the race from the session list
        io.emit('receptionist-update', { raceId: deletedRace.id, action: 'remove' });
        // Notify Next Race and S-O about the deleted race
        io.emit('race-deleted', { 
            raceId: deletedRace.id,
        });
        // Only adjust `currentSessionIndex` if the deleted race was the active session
        if (index === currentSessionIndex) {
            currentSessionIndex = Math.max(0, currentSessionIndex - 1);
        }
        // Handle no more upcoming races
        if (raceSessions.length === 0) {
            io.emit('no-more-races');
        } else {
            currentSessionIndex = emitNextSession(io, currentSessionIndex, raceSessions);
        }
    }
};

// Update race mode and emit flag updates
const updateRaceMode = (mode, io, raceSessions, currentSessionIndex) => {
    const validModes = ['Loading', 'Safe', 'Hazard', 'Danger', 'Finish'];
    if (!validModes.includes(mode)) {
        return;
    }
    const currentRace = raceSessions[currentSessionIndex];
    if (!currentRace || currentRace.status !== 'in-progress') {
        return;
    }

    lastFlagState = mode;
    
    io.emit('flag-updated', { mode }); 
};

// Allow frontend to request last known flag state
const getLastFlagState = (socket) => {
    socket.emit('flag-updated', { mode: lastFlagState });
};

// Record laptimes
const recordLapTime = (raceId, lapTimeData, io) => {
    if (!lapTimesStore[raceId]) return;
    lapTimesStore[raceId].push(lapTimeData);
    io.emit('lap-times-update', lapTimesStore[raceId]);
};

// Next sessions
const emitNextSession = (io, currentSessionIndex, raceSessions) => {
    let nextIndex = currentSessionIndex; 
    while (nextIndex < raceSessions.length && raceSessions[nextIndex].status !== 'upcoming') {
        nextIndex++;
    }
    if (nextIndex < raceSessions.length) {
        const nextRace = raceSessions[nextIndex];
        io.emit('next-session', {
            raceId: nextRace.id,
            drivers: nextRace.drivers,
            cars: nextRace.cars,
        });
        return nextIndex;
    } else {
        io.emit('no-more-races');
        return currentSessionIndex;
    }
};

module.exports = {
    lapTimesStore,
    getNextRaceNumber,
    startRaceSession,
    updateRaceMode,
    finishRaceSession,
    recordLapTime,
    editRace,
    deleteRace,
    emitNextSession, 
    startRaceTimer, 
    resetRaceTimer,
    getLastFlagState,
    getRemainingTime: () => remainingTime,
};
