document.addEventListener('DOMContentLoaded', () => {
    const buttonsContainer = document.getElementById("buttons-container");
    const countdownDisplay = document.getElementById("countdown-timer");
    const lapTimesTableBody = document.getElementById("lap-times-table-body");
    const socket = io();
    let cars = [];
    let raceStarted = false; 
    let raceStartTime = null;
    let lastLapTimestamps = {};

    // Ask for latest race session, timer, and lap times on page load
    socket.emit('current-session');  
    socket.emit('request-timer');    
    socket.emit('request-lap-times');

    // Render buttons for lap-line tracking WITH REAL LAP TIME COUNTING
    function renderButtons() {
        buttonsContainer.innerHTML = '';
        if (cars.length > 0) {
            cars.forEach((car, index) => {
                const button = document.createElement("button");
                button.textContent = `${car.car} - ${car.driver}`;
                button.disabled = !raceStarted;
                button.addEventListener('click', () => {
                    if (!raceStarted || !raceStartTime) return;
                    const now = Date.now();
                    const lastLapTime = lastLapTimestamps[index] || raceStartTime;
                    const lapTime = ((now - lastLapTime) / 1000).toFixed(2);
                    lastLapTimestamps[index] = now;
                    const lapData = {
                        carNumber: index + 1,
                        driver: car.driver,
                        lapTime: lapTime,
                        timestamp: Date.now(),
                    };
                    socket.emit('lap-time', lapData); 
                });
                buttonsContainer.appendChild(button);
            });
        } else {
            buttonsContainer.textContent = 'No cars available for this session.';
        }
    }

    // Update button state based on race status
    function updateButtonState() {
        buttonsContainer.querySelectorAll("button").forEach((button) => {
            button.disabled = !raceStarted;
        });
    }
    
    // Update the lap times table
    function updateLapTimes(lapTimes) {
        lapTimesTableBody.innerHTML = '';
        lapTimes.forEach((lap) => {
            const row = lapTimesTableBody.insertRow();
            row.insertCell(0).textContent = lap.carNumber;
            row.insertCell(1).textContent = lap.driver;
            row.insertCell(2).textContent = `${lap.lapTime}s`;
        });
    }

    // Load the current session from the server & restore race state
    socket.on('current-session', (data) => {
        if (data && data.drivers) {
            cars = data.drivers.map((driver, index) => ({
                car: `Car ${index + 1}`,
                driver,
            }));
            
            if (data.status === "in-progress") {
                raceStarted = true;
                raceStartTime = Date.now(); 
                lastLapTimestamps = {};
            }

            renderButtons();
            updateButtonState();
        } else {
            buttonsContainer.textContent = 'No race data available.';
        }
    });

    // Load lap times when page loads
    socket.on("lap-times-update", (lapTimes) => {
        updateLapTimes(lapTimes);
    });

    // Load the timer when page loads
    socket.on("timer-update", (time) => {
        if (countdownDisplay) { 
            countdownDisplay.textContent = `${time}s`;
        }
    });

    // Handle race start event
    socket.on("race-started", () => {
        lapTimesTableBody.innerHTML = ''; 
        raceStarted = true;
        raceStartTime = Date.now();
        lastLapTimestamps = {};
        updateButtonState();
    });
    
    // Handle race finished event
    socket.on("race-finished-status", () => {
        raceStarted = false;
        updateButtonState();
    });

});
