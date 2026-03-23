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

## **Achieved review points:**
1. The Next Race display shows the drivers names, and the cars they're assigned to.
2. If there is no upcoming race after the last session is ended, the Safety Official sees no upcoming races message.
3. The README.md file at the root of the project describes how to launch the project.
4. The receptionist can see a list of upcoming races.
5. The receptionist can add/edit/remove drivers from a race. (while creating at least)
6. The upcoming race session, is displayed on the Next Race display.
7. The receptionist can add new race sessions.
8. It is not possible to have two drivers with the same name.
9. If there are no upcoming races, no sessions are displayed.
10. The safety official has one active button, which starts the race when pressed.
11. When the Safety Official selects "Safe", the Flag screen is green.
12. When the race is started, the following happens:
- The race mode is changed to "Safe"
- The leader board changes to the current race.
- The Next Race screen switches to the subsequent race session.
- The Safety Official sees race mode controls.
13. When the Safety Official selects "Hazard", the Flag screen is yellow.
14. When the Safety Official selects "Danger", the Flag screen is red.
15. When the Safety Official selects "Finish", the Flag screen is chequered.
16. When the race session starts, the Lap-Line Observer sees a button for each car.
17. The lap button for each car has a large tappable area.
18. When the lap button is pressed for a car, the leader board is updated.
19. The buttons disappear or are visibly disabled between races.
20. The leaderboard shows the current lap for each car.(The first lap starts when the car crosses the leader board for the first time.)
21. The leaderboard shows the drivers name and car number.
22. The leaderboard shows the remaining time on the timer.
23. The server is written in Node.JS
24. Communication between interfaces utilises messages sent via Socket.IO.
25. The server can be started with npm start
26. The interfaces are reachable via their correct paths.
27. The environment variable access codes match the accepted access codes entered into the interfaces.
28. The Front Desk, Race Control and Lap-line Tracker require access codes to function correctly.
29. The interface re-prompts the user to enter a correct access key when an incorrect access key is inserted.
30. Communication between interfaces is in real-time. API calls must not be used to send data.(For example, when the race mode is changed by the Safety Official, the flag displays change in real time)
31.  When the Safety Official ends the race session, the next session appears on their interface.
32. The leader board is ordered by fastest lap times
33. Communication between the interfaces certainly does not use a polling convention. (means clients would constantly ask for updates instead of receiving them)
34. The server will not start unless environment variables are set for interface access keys.
35. The server waits 500ms to respond if an incorrect access key is entered in the interface.
36. When the race session is ended, the race mode changes to "Danger".
37. When the race mode changes to "Finish", the race controls disappear, and a button appears to end the race session.
38. The receptionist can delete an upcoming race.
39. The race drivers cannot be edited after the race is safe to start.
40. The leader board shows the fastest lap time for each car.
41. When the race session is ended, the Next Race display shows an additional message to proceed to the paddock.
42. Race sessions disappear from the Front Desk interface once it is safe to start.
43. The leaderboard shows the flag color for the current race mode. 
44. The interfaces are reachable by devices on other networks (not just localhost). The interfaces must be reachable by devices on other networks. For example, the interface must be reachable from a mobile phone browser, while the server and interfaces are served from a computer.
45. The Race Control interface is designed for a mobile interface.
46. The Lap-line Tracker is designed for a tablet, featuring large tappable buttons for each car.(It should work in Landscape or Portrait)
47. The receptionist can assign drivers to specific cars. (EXTRA)
48. The server can be started in developer mode with npm run dev.(The countdown timer runs for 1 minute instead on 10 minutes.)
49. same as last one?: The countdown timer is 1 minute in dev mode (instead of 10 minutes).
50. The README.md file at the root of the project has a user guide, describing the core functionality of the user interfaces

## **Not achieved review points:**
1. The system state is persisted. (BONUS/EXTRA/NOT MANDATORY)
(When the server is restarted, the system resumes with the exact same. I.e. the race counter continues counting down, and upcoming races are not lost.)
