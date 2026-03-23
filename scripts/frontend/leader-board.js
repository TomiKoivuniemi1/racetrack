document.addEventListener('DOMContentLoaded', () => {
    const countdownTimer = document.getElementById('countdown-timer');
    const leaderboardTable = document.getElementById('leaderboardTable').getElementsByTagName('tbody')[0];
    const raceStatusElement = document.getElementById('race-status');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const socket = io();

    // Request the last known leaderboard when the page loads
    socket.emit('request-leaderboard');
    // Request the last known lap-times when loading
    socket.emit('request-lap-times');
    // Request the last known flag status when loading
    socket.emit('request-flag-status');

    // Function to update leaderboard
    function updateLeaderboard(cars) {
        leaderboardTable.innerHTML = ''; 
        if (!cars || cars.length === 0) {
            const row = leaderboardTable.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 5;
            cell.classList.add('no-data-message');
            cell.textContent = 'No leaderboard data available.';
            return;
        }
        cars.forEach((car, index) => {
            const row = leaderboardTable.insertRow();
            row.insertCell(0).textContent = index + 1;
            row.insertCell(1).textContent = car.driver;
            row.insertCell(2).textContent = car.carNumber;
            let fastestLapText = "-";
            if (typeof car.fastestLapTime === "number" && !isNaN(car.fastestLapTime)) {
                fastestLapText = `${car.fastestLapTime.toFixed(2)}s`;
            }
            row.insertCell(3).textContent = fastestLapText;
            row.insertCell(4).textContent = car.currentLap || '-';
        });
    }

    // Ensure leaderboard and lap times stay after refresh
    socket.on('leaderboard-update', (cars) => {
        updateLeaderboard(cars);
    });

    socket.on('request-lap-times', () => {
        const currentRace = raceSessions[currentSessionIndex];
        if (!currentRace) return;
    
        // Retrieve stored lap times
        const raceId = currentRace.id;
        const lapTimes = lapTimesStore[raceId] || [];
    
        // Send lap times back to frontend
        socket.emit('lap-times-update', lapTimes);
    });
    
    socket.on('race-status-update', (data) => {
        if (data && data.message) {
            raceStatusElement.textContent = data.message;
        }
    });

    socket.on('race-started', (data) => {
        raceStatusElement.textContent = `Race "${data.raceId}" has started!`;
        updateLeaderboard(data.cars.map((entry) => ({
            driver: entry.driver,  
            car: entry.car,  
            fastestLapTime: "-",  
            currentLap: "-", 
        })));
    });

    socket.emit('request-timer');

    socket.on('timer-update', (time) => {
        countdownTimer.textContent = `${time}s`;
    });

    socket.on('lap-times-update', (lapTimes) => {
        const updatedCars = {};
        lapTimes.forEach((lap) => {
            const car = updatedCars[lap.carNumber] || { ...lap, fastestLapTime: Infinity, currentLap: 0 };
            car.currentLap++;
            const parsedLapTime = parseFloat(lap.lapTime);
            if (!isNaN(parsedLapTime)) {
                car.fastestLapTime = Math.min(car.fastestLapTime, parsedLapTime);
            }
            updatedCars[lap.carNumber] = car;
        });
        updateLeaderboard(Object.values(updatedCars).sort((a, b) => (a.fastestLapTime || Infinity) - (b.fastestLapTime || Infinity)));
    });
    socket.on('flag-updated', (data) => {
        updateFlagDisplay(data.mode);
    });

    function updateFlagDisplay(mode) {
        const flagElement = document.getElementById('race-flag');
        if (flagElement) {
            flagElement.textContent = `Current Flag: ${mode.toUpperCase()}`;
        }
    }

    socket.on('race-finished-status', (data) => {
        raceStatusElement.textContent = data.message;
        if (data.results) updateLeaderboard(data.results);
    });

    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    });
});
