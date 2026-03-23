document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const messageDiv = document.getElementById('login-message');
    const socket = io();  

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        messageDiv.textContent = '';
        const accessKey = document.getElementById('accessKey').value.trim();

        if (!accessKey) {
            messageDiv.textContent = 'Please enter an access key.';
            return;
        }
        socket.emit('login', accessKey);
        socket.on('login-success', (data) => {
            switch (data.role) {
                case 'Receptionist':
                    window.location.href = '/front-desk';
                    break;
                case 'Safety Official':
                    window.location.href = '/race-control';
                    break;
                case 'Lap-line Observer':
                    window.location.href = '/lap-line-tracker';
                    break;
                case 'Flag Bearer':
                    window.location.href = '/race-flags';
                    break;
                default:
                    messageDiv.textContent = 'Invalid access key for this role.';
            }
        });

        socket.on('login-error', (error) => {
            messageDiv.textContent = error.message || 'Invalid Access Key.';
        });
    });
});
