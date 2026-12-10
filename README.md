# Term-Project
**MachineFlow** is a  full stack production scheduling and emplyee management application designed for use in an average machine shop.  It provides a place for tracking of upcoming jobs, organization of deadlines, highlighting importnt work, and managing of employees.

## Features

### Production dashboard
- View production jobs in a table (15 jobs per page).
- Search by job number or part number.
- Filter jobs by status, priority, and due date.
- View summary statistics, including total jobs, jobs due this week, HOT jobs, and machines running
- Highlight HOT jobs that require extra attention.
- View a **Tool of the Day** feature that retrieves machining-related information and imagery from a Wikipedia API.

### Job management
- Create, edit, and delete production jobs (Only for authorized employees, like the **Production Manager**).
- Track job numbers, part numbers, quantities, revision levels, start dates, due dates, and job status.
- Assign priority based on deadline proximity, with a manual HOT-job override.

### Employee management and authentication
- Log in and log out with an employee number and password.
- Authenticate using database-backed sessions and HTTP-only cookies.
- Store password hashes rather than plaintext passwords.
- Protect dashboard pages and API endpoints with server-side authentication and permission checks.
- Allow authorized managers to view employee accounts and create new employee records with roles and permissions.

## Live application

**Deployed site:** https://machineflow.onrender.com/

> **Access:** A valid employee account is required to sign in.

## Local installation

### Prerequisites
- Node.js and npm
- A PostgreSQL database with the application's required schema (for example, a Neon database)
- Valid login credentials for an account already in the database

### Setup

1. Clone the repository and enter the project folder.

2. Install dependencies.
   - npm install

3. Create a `.env` file in the project root with your own database connection string.

4. Start the application locally.
   -npm run dev

5. Visit `http://localhost:3001` in your browser and log in using an existing account.

### npm scripts

-npm run dev : Start locally, loading values from `.env` 
-npm start : Start the server for hosting 

## Design Choices

MachineFlow was developed using the following technologies:

### Frontend
- **HTML5:** Provides the structure for the login page, production dashboard, and employee management page.
- **CSS3:** Used to create a responsive, organized, and user-friendly interface.
- **JavaScript:** Handles user interactions, form submissions, dynamic content, and communication with the backend through the Fetch API.

### Backend
- **Node.js:** Provides the JavaScript runtime for the server.
- **Express.js:** Handles server-side routing, API endpoints, authentication, and middleware.
- **PostgreSQL:** Stores production jobs, employee accounts, and session information.
- **Neon:** Provides the cloud-hosted PostgreSQL database.

### Additional Technologies
- **Wikipedia REST API:** Retrieves machining-related information and images for the Tool of the Day feature.
- **Render:** Hosts the deployed web application.
- **Git and GitHub:** Used for version control and project management.
- **npm:** Manages application dependencies and scripts.

### Folder Responsibilities

- **controllers:** Handle incoming requests, validate information, and coordinate application operations.
- **models:** Communicate with the PostgreSQL database and perform database queries.
- **routes:** Define the application's API endpoints.
- **middleware:** Protects restricted routes by verifying authentication and user permissions.
- **public:** Contains the frontend HTML, CSS, JavaScript, and images.
- **scripts:** Contains utility scripts used during application setup.
- **utils:** Contains reusable helper functions, including password hashing and verification.
- **server.js:** Configures and starts the Express server.

## PostGres Database Tables

### Users

Stores employee account information.

Important fields include:
- Employee number
- Employee name
- Password hash
- Role
- Permission to manage production jobs
- Permission to manage employees

Passwords are stored as hashes instead of plaintext values.

### Jobs

Stores production scheduling information.

Important fields include:
- Job number
- Part number
- Quantity
- Revision level
- Start date
- Due date
- Production status
- HOT job designation

Job priority is determined based on the approaching due date, with an option for authorized users to manually mark important jobs as HOT.

### Sessions

Stores session information used to authenticate users across requests.

This allows MachineFlow to maintain authenticated sessions without requiring employees to log in for every request.

## Technical Hurdles

### Organizing Express Routes, Controllers, and Database Models

One challenge I encountered while developing MachineFlow was learning how to organize my backend using Express routes, controllers, and database models. Initially, understanding how these components worked together was confusing. Through this project, I learned that routes define the API endpoints, controllers handle requests and application logic, and models communicate with the PostgreSQL database. Separating these responsibilities helped me write cleaner, more organized code and made debugging much easier. This experience gave me a better understanding of how larger full-stack applications are structured and maintained.

### Difficulty: Authentication and Authorization

Another major difficulty I faced while developing MachineFlow was implementing the authentication and authorization. Since we did not really get to touch on how to do this with node, I initially struggled with understanding how to securely verify employee credentials, hash passwords, and maintain login sessions using cookies and a PostgreSQL database. It was also challenging to distinguish between authentication, which verifies a user's identity, and authorization, which determines what actions they are allowed to perform. Implementing different permissions for regular employees and production managers required me to think carefully about how to protect certain pages and API endpoints. Although this was one of the more difficult parts of the project, it helped me better understand web application security and how user accounts and permissions are managed in full-stack applications.

## Future Improvements

Although MachineFlow meets its current project goals, several features could be added in future versions.

Possible improvements include:

- Allowing authorized managers to edit existing employee accounts and permissions.
- Allowing employees to change their own passwords.
- Adding machine assignments for individual production jobs.
- Tracking production progress and completed quantities.
- Providing more detailed machine utilization statistics.
- Adding notifications for approaching deadlines and HOT jobs.
- Improving reporting and data visualization.
- Expanding security features and authorization testing.

These additions would make MachineFlow more useful for day-to-day operations in a real manufacturing environment.

## AI Acknowledgment

Artificial intelligence (AI) was used throughout the development of MachineFlow as a learning and development resource.

AI assistance was used to explore new programming concepts, understand unfamiliar technologies, troubleshoot errors, and learn alternative approaches to implementing application features. It was particularly helpful with CSS styling, improving the user interface, and understanding and implementing authentication, password hashing, session management, and user permissions.

Rather than relying solely on AI-generated solutions, I used these interactions as soctratical opportunities to expand my programming knowledge through questions and have a better understanding of how different components of a full-stack application work together.

AI served as a valuable educational and troubleshooting tool throughout the project, helping me learn and apply techniques that extended beyond my previous programming experience.
