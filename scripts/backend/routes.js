const path = require('path');

const initRoutes = (app, io) => {
    const webPath = path.join(__dirname, '../../web');

    // Serve static files for all routes
    const servePage = (route, fileName) => {
        app.get(route, (req, res) => {
            res.sendFile(path.join(webPath, fileName), (err) => {
                if (err) {
                    console.log(`Error serving ${fileName}:`, err.message);
                    res.status(500).send('Internal Server Error');
                }
            });
        });
    };

    // Define routes for various pages
    servePage('/', 'index.html');
    servePage('/front-desk', 'front-desk.html');
    servePage('/race-control', 'race-control.html');
    servePage('/lap-line-tracker', 'lap-line-tracker.html');
    servePage('/race-flags', 'race-flags.html');
    servePage('/leader-board', 'leader-board.html');
    servePage('/next-race', 'next-race.html');
    servePage('/race-countdown', 'race-countdown.html');
    servePage('/driver', 'driver.html');
    servePage('/login', 'login.html');
};

module.exports = { initRoutes };
