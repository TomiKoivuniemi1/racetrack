# **racetrack info-screens**
1. Run npm install (if needed) to install all dependencies.

2. Start the server with npm start (or npm run dev).

    NOTE: In some ocasions running ``npm run dev``, specially windows/wsl:ubuntu users, appears an error ``sh: 1: cross-env: Permission denied`` stopping the server.

    You could type in the terminal ``$ chmod +x node_modules/.bin/cross-env`` to allow ``cross-env`` to have executable permissions. 


3. Access the application at http://localhost:3000.

4. To make the project worldwide you could use ngrok (https://ngrok.com/):
    - After register in the ngrok website you should follow the instructions to install it on your computer. (In Linux version https://dashboard.ngrok.com/get-started/setup/linux)

    - Then you need to link your computer with the token provided by ngrok with this command: 
        ``$ ngrok config add-authtoken [your token]``

    - And it will be ready to port-forward with the following instruction:
        ``$ ngrok http http://localhost:3000``

        It will appear the URL of your app similar like this:
        ``Forwarding https://ac47-91-157-147-252.ngrok-free.app``  

    Note: Keep in mind that you would need one terminal to run the project and another to run the ngrok gateway.

## **Main Screen:**
![alt-text](./y_imgs/main_scr.png)

There is 3 buttons where you could select:
- Employee: Where you could select the role by 'Access keys'.
- Race Driver: The Driver could access to check the info they needed.
- Spectator: It is a 'Leaderboard' that informs to the audience how is going the race.

### **Employee:**
![alt-text](./y_imgs/login_scr.png)

- key: '1' role: 'Receptionist'         (ACCESS_KEY_RECEPTIONIST)
- key: '2' role: 'Safety Official'      (ACCESS_KEY_SAFETY_OFFICIAL)
- key: '3' role: 'Lap-line Observer'    (ACCESS_KEY_LAP_LINE_OBSERVER)
- key: '4' role: 'Flag Bearer'          (ACCESS_KEY_FLAG_BEARER)

### Key '1' Receptionist (front-desk)
![alt-text](./y_imgs/front-desk_scr.png)

Here you could register and assign cars to the drivers when they arrive to the front desk.

### Key '2' Safety Official
![alt-text](./y_imgs/race-control_scr.png)

This interface is dessigned to be used on a mobile phone browser.
Sure your safety official knows how to use it ;)

### Key '3' Lap-line Observer
![alt-text](./y_imgs/lap-line_scr.png)

Simple tablet interface that when the race starts the observer could click on the car that passes the goal line showing the lap time.

### Key '4' Flag Bearer
![alt-text](./y_imgs/flag-bearer_scr.png)

On the big screens will show the different flags of the race situation (Green, Yellow, Red, Chequered)
-------------------------------

## **Race Driver:**
![alt-text](./y_imgs/driver_scr.png)

- Next Race: information about the next race to check the car assigned.
- Race Countdown
- Race Flags: to know the flag situation (Green, Yellow, Red, Chequered) 

## **Spectator:**
![alt-text](./y_imgs/leaderboard_scr.png)

On the screens we have a leaderboard where the fans can watch live the cars position, fast lap and main lap.

## **Manual testing example for reviewing** 
1. After 'npm start'open all clients ready on separate tabs in browser on 'localhost:3000'
2. Register races in /front-desk 
3. Start first on in /race-control 
4. Record laptimes in /lap-line-tracker
5. See leaderboard for updates of laptimes in /leader-board 
6. Switch race modes in /race-control
7. See flags change in /race-flags  or /leader-board after switching modes in /race-control 
8. Finish and end race in /race-control 
9. See next-race update in /next-race 
10. See countdown in /race-countdown

## **Technologies:**
- node.js: Backend server.
- express.js: For creating and managing server routes.
- socket.io: For real-time communication between server and client interfaces.
- HTML/CSS: Frontend UI.

## **ROUTES:**
- /front-desk         -> Receptionist Interface
- /race-control       -> Safety Official Interface
- /lap-line-tracker   -> Lap-line Observer Interface
- /race-flags         -> Race Flag Display
- /leader-board       -> Public Leaderboard
- /next-race          -> Public Display for Drivers
- /race-countdown     -> Countdown Timer for Drivers

## **JavaScripts**
### **Backend**
- race-sessions.js – Handles race session related events.
- routes.js – Contains routes for handling page requests.
- server.js – Handles server setup and shutdown.
- sockets.js – Manages WebSocket events and connections for real-time communication.

### **Frontend**
- front-desk.js – Handles the race registration form and submission for the front desk interface.
- lap-line-tracker.js – Manages lap-time tracking for the lap-line observer interface.
- leader-board.js: Displays lap times and flags.
- login.js – Handles login logic, authentication, and redirects based on user roles.
- next-race.js – Displays the next race session.
- race-control.js – Manages race start, mode updates, and ending the race for the safety official interface.
- race-countdown.js - Displays the time left for the current race for drivers
- race-flags.js - Displays the current race mode flag in real-time.
