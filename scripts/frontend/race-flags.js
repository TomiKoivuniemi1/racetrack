document.addEventListener('DOMContentLoaded', () => {
    const gifMap = {
        loading: '/static/flag-loading.gif',
        safe: '/static/flag-safe-green.gif',
        hazard: '/static/flag-hazard-yellow.gif',
        danger: '/static/flag-danger-red.gif',
        finish: '/static/flag-finish-chequered.gif',
    };

    function updateGif(mode) {
        const normalizedMode = mode?.toLowerCase();
        const gifUrl = gifMap[normalizedMode];
        if (gifUrl) {
            document.body.innerHTML = `<img src="${gifUrl}" alt="${mode} flag" />`;
        } else {
            document.body.innerHTML = '<p>No GIF selected.</p>';
        }
    }

    const socket = io();

    // Request the last known flag when the page loads
    socket.emit('request-flag-status');

    // Listen for flag updates from the server
    socket.on('flag-updated', (data) => {
        if (data && data.mode) {
            updateGif(data.mode);
        }
    });

    // Default loading GIF
    document.body.innerHTML = '<img src="/static/flag-loading.gif" alt="loading flag" />';
});
