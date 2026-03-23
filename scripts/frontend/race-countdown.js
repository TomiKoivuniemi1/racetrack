document.addEventListener('DOMContentLoaded', () => {
    const countdownTimer = document.createElement('p');
    const raceStatusMessage = document.createElement('p');

    document.body.appendChild(countdownTimer);
    document.body.appendChild(raceStatusMessage);

    const socket = io();
    socket.emit('current-session');
    socket.on('current-session', (data) => {
        if (data && data.raceId) {
            raceStatusMessage.textContent = `Race: ${data.raceId}`;
            countdownTimer.textContent = 'Waiting for race to start...';
        }
    });
    
    socket.on('race-started', (data) => {
        raceStatusMessage.textContent = `Race "${data.raceId}" has started!`;
    });
    
    socket.emit('request-timer');
    
    socket.on('timer-update', (time) => {
        countdownTimer.textContent = `${time}s`;
    });
    
    socket.on('race-finished', () => {
        countdownTimer.textContent = '00:00';
        raceStatusMessage.textContent = 'Race has finished!';
    });

    socket.on('no-more-races', () => {
        countdownTimer.textContent = 'No upcoming races.';
        raceStatusMessage.textContent = 'Waiting for a race to start..';
    });
});
