# SkillConnect – Bridging Skills and Employment

## About the Project

SkillConnect is a web-based recruitment platform designed to connect job seekers with suitable employment opportunities based on their skills, qualifications, and experience.

The platform aims to reduce the gap between the skills candidates possess and the skills employers require. It provides a structured way for learners to showcase their abilities and for employers to identify candidates who meet their job requirements.

This project focuses on supporting **Sustainable Development Goal 8 (SDG 8): Decent Work and Economic Growth**, with particular relevance to the Gajuwaka region of Visakhapatnam.

## Key Features

### For Learners
- User registration and login.
- Create and manage learner profiles.
- Add educational qualifications, skills, experience, and certifications.
- Assess skills through domain-based tests.
- Receive skill verification based on assessment performance.
- Explore job opportunities based on skills and eligibility.
- Apply for suitable jobs and manage applications.
- View learning roadmaps to improve relevant skills.

### For Employers
- Employer registration and login.
- Create and manage job postings.
- Specify required skills, proficiency levels, and eligibility criteria.
- Create job-specific multiple-choice assessments.
- View applicants and their profiles.
- Evaluate applicants based on their skills and qualifications.

### Skill Verification and Job Matching
- Assessments help evaluate a learner's knowledge in different domains.
- Skills scoring at least 65% can receive a verification status.
- Job eligibility is evaluated using relevant skill levels and experience requirements.
- Job recommendations help learners identify opportunities that match their profiles.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Database Integration | Mongoose, MongoDB Node.js Driver |
| Authentication | bcrypt |
| File Uploads | Multer |
| Environment Configuration | dotenv |
| Version Control | Git and GitHub |

## Project Structure

```text
SkillConnect/
│
├── models/
│
├── public/
│   └── Frontend files (HTML, CSS, JavaScript, images)
│
├── uploads/
│   └── Uploaded profile pictures and certificates
│
├── new.html
├── sample.html
│
├── questions.json
├── test.questions.json
├── to_import_questions.js
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
├── .env
└── README.md
```

**Note:** The `public/` folder and its frontend files should be included in the repository if they are part of the application. The `uploads/` folder is used for uploaded files and may be created by the server when it starts.

## Installation and Setup

### Prerequisites

- Node.js (preferably version 20 or later)
- npm
- MongoDB Atlas account
- GitHub account

### 1. Clone the Repository

```bash
git clone https://github.com/gavaraneelima0/SkillConnect.git
cd SkillConnect
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory of the project.

Add the following variables:

```env
MONGO_URI=your_mongodb_connection_string
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

Replace the placeholders with your own MongoDB Atlas connection string.

The application currently uses `MONGO_URI` for its Mongoose connection and `MONGODB_URI` for its native MongoDB client connection. Both should be configured.

**Important:** Never upload your `.env` file or expose your database credentials publicly.

### 4. Configure MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user with appropriate permissions.
3. Configure Network Access to allow your application to connect.
4. Add your MongoDB connection string to the `.env` file.
5. Ensure the database name used by the application is configured correctly.

### 5. Run the Application

Start the backend server:

```bash
npm start
```

The application uses port `3000` by default.

Open the forwarded port in your browser to access the application.

## Security

- Database credentials are stored in environment variables.
- `.env` and `node_modules/` are excluded from Git tracking.
- Passwords are hashed using bcrypt before being stored.
- File uploads are handled using Multer.

## Project Objective

SkillConnect aims to make recruitment more skill-oriented by helping job seekers understand their abilities and find suitable opportunities while helping employers identify candidates based on relevant skills and qualifications.

The project supports the goal of improving access to employment opportunities and encouraging continuous skill development.

## Project Status

SkillConnect is an academic project developed as a web-based application. It is intended for demonstration and further development.

## Team

**Project:** SkillConnect – Bridging Skills and Employment

**Focus Area:** Skill-Based Recruitment and Employment

**Location:** Gajuwaka, Visakhapatnam, Andhra Pradesh

**SDG Alignment:** SDG 8 – Decent Work and Economic Growth

---

*Developed as an academic project to bridge the gap between skills and employment.*
