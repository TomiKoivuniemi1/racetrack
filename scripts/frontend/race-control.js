document.addEventListener('DOMContentLoaded', () => {
    const raceNameElement = document.getElementById('race-name');
    const startRaceButton = document.getElementById('start-race');
    const safeModeButton = document.getElementById('safe-mode');
    const hazardModeButton = document.getElementById('hazard-mode');
    const dangerModeButton = document.getElementById('danger-mode');
    const finishRaceButton = document.getElementById('finish-race');
    const countdownTimer = document.getElementById('countdown-timer');
    const endRaceButton = document.getElementById('end-race');
    let currentRaceId = null;
    let currentRaceStatus = null;
    const socket = io();

    // Attach event listeners to buttons for race control actions
    startRaceButton.addEventListener('click', () => {
    socket.emit('flag-updated', { mode: 'Safe' });
    socket.emit('start-race'); 
    updateUIForRaceStart()
    });
    safeModeButton.addEventListener('click', () => {
        socket.emit('flag-updated', { mode: 'Safe' });
        });
    
    hazardModeButton.addEventListener('click', () => {
        socket.emit('flag-updated', { mode: 'Hazard' });
        });
    
    dangerModeButton.addEventListener('click', () => {
        socket.emit('flag-updated', { mode: 'Danger' });
        });
    
        finishRaceButton.addEventListener('click', () => {
    socket.emit('flag-updated', { mode: 'Finish' });
    socket.emit('finish-race');
    });
    endRaceButton.addEventListener('click', () => {
        socket.emit('end-race');
        endRaceButton.style.display = 'none';
        startRaceButton.style.display = 'inline-block';
        startRaceButton.disabled = false; 
        socket.emit('flag-updated', { mode: 'Danger' });
    });
    
    // Buttons on page load when no races are registered
    startRaceButton.disabled = true;
    safeModeButton.style.display = 'none';
    hazardModeButton.style.display = 'none';
    dangerModeButton.style.display = 'none';
    finishRaceButton.style.display = 'none';
    endRaceButton.style.display = 'none';

    // Fetch the currently active race session from the server on page load
    socket.emit('current-session');

    // Listen for updates on the current race session
    socket.on('current-session', (data) => {
    if (data) {
        if (data.status === 'finished') {
            socket.emit('request-next-session'); 
            return;
        }
        currentRaceId = data.raceId;
        currentRaceStatus = data.status;
        raceNameElement.textContent = `Race: ${data.raceId}`;
        if (data.status === 'in-progress') {
            updateUIForRaceStart();
        } else if (data.status === 'upcoming') {
            startRaceButton.disabled = false; 
        }
    } 
    });

    // Listen for race start
    socket.on('race-started', (data) => {
        if (!data || !data.raceId) {
            return;
        }
        currentRaceId = data.raceId;  
        currentRaceStatus = 'in-progress';
        updateUIForRaceStart();
    });
    
    // Show end race button
    socket.on('show-end-race-button', (data) => {
        if (data.raceId === currentRaceId) {
            endRaceButton.style.display = 'inline-block';
            endRaceButton.disabled = false;
        }
    });
    
    // Emit race end to get next session
    socket.on('end-race', () => {
        socket.emit('request-next-session'); 
    });

    // Listen for the next session update
    socket.on('next-session', (data) => {
        if (!data || !data.raceId) {
            raceNameElement.textContent = 'No more races registered. Please register new races.';
            return;
        }
        currentRaceId = data.raceId; 
        currentRaceStatus = 'upcoming';
        raceNameElement.textContent = `Race: ${data.raceId}`;
        startRaceButton.disabled = false;
    });  

    // Ask server for the timer
    socket.emit('request-timer'); 

    // Timer updates
    socket.on('timer-update', (time) => {
    countdownTimer.textContent = `${time}s`;
    if (time === 0 && currentRaceStatus === 'in-progress') {
        endRaceButton.style.display = 'inline-block';
        endRaceButton.disabled = false;
    }
    });

    // Listen for the race finish
    socket.on('race-finished-status', (data) => {
    if (data.raceId === currentRaceId) {
        currentRaceStatus = 'finished';
        startRaceButton.style.display = 'none';
        safeModeButton.style.display = 'none';
        hazardModeButton.style.display = 'none';
        dangerModeButton.style.display = 'none';
        finishRaceButton.style.display = 'none';
        endRaceButton.style.display = 'inline-block';
        endRaceButton.disabled = false;
    }
    });

    // Update UI when no more races left
    socket.on('no-more-races', () => {
    startRaceButton.disabled = true;
    endRaceButton.style.display = 'none';
    updateRaceControlUI(null); 
    });

    // FUNCTIONS
    function updateMode(mode) {
        socket.emit('update-mode', mode);
    }
        
    function updateRaceControlUI(data) {
        if (data) {
            raceNameElement.textContent = `Race: ${data.raceName} (${data.status})`;
        } else {
            raceNameElement.textContent = 'no upcoming races';
        }
    }

    function updateUIForRaceStart() {
        startRaceButton.disabled = true;
        safeModeButton.style.display = 'inline-block';
        safeModeButton.disabled = false;
        hazardModeButton.style.display = 'inline-block';
        hazardModeButton.disabled = false;
        dangerModeButton.style.display = 'inline-block';
        dangerModeButton.disabled = false;
        finishRaceButton.style.display = 'inline-block';
        finishRaceButton.disabled = false;
        endRaceButton.style.display = 'none';
    }
});
