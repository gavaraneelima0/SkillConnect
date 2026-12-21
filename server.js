require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt'); // Make sure this is at the top of your file
const multer = require('multer');
const fs = require('fs');
const app = express();
const compression = require('compression');

const PORT = process.env.PORT || 3000;

// ---------------- MongoDB Connection ----------------
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("✅ MongoDB connected"))
.catch(err => console.error("❌ MongoDB error:", err));

const { MongoClient } = require('mongodb');
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);
let db;


// ---------------- Middleware ----------------
app.use(express.json({ limit: '5mb' }));       // or larger if needed
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cors());
app.use(express.json());
app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath);
app.use('/uploads', express.static(uploadsPath));
app.use('/uploads/certificates', express.static(path.join(__dirname, 'uploads/certificates')));

app.delete('/api/learner/:email/deleteCertificate/:filename', async (req, res) => {
  const { email, filename } = req.params;
  const filePath = path.join(__dirname, 'uploads/certificates', filename);

  try {
    const learner = await Learner.findOne({ email });
    if (!learner) return res.status(404).json({ error: "Learner not found" });

    // ✅ Fix: Use correct array and key
    learner.certs = learner.certs?.filter(cert => {
      const storedFilename = cert.file?.split("/").pop();
      return storedFilename !== filename;
    });

    await learner.save();

    // Try deleting the actual file
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error("File deletion error:", err.message);
        // Optionally respond with a warning if needed
      }
    });

    res.json({ message: "Certificate deleted successfully" });
  } catch (err) {
    console.error("Error deleting certificate:", err);
    res.status(500).json({ error: "Failed to delete certificate" });
  }
});



// ---------------- Mongoose Schema ---------------

const LearnerSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: String,
  profilePic: String, // base64 image

  // 🔐 Auth
  password: String, // hashed

  // 📞 Basic Info
  phone: String,
  gender: String,
  dob: String,


  // 🧠 Onboarding Data
  sector: String,
  domains: [String],
  experience: String,

  // 🎓 Education
  education: [{
    level: String,
    institute: String,
    yearPassing: String,
    percentage: String
  }],

  // 🧠 Skills
 skills: [
    {
      name: String,            // e.g. "HTML"
      domain: String,          // e.g. "Web Development"
      percentage: Number,      // e.g. 75
      verified: Boolean        // true if percentage >= 65
    }
  ],

  // 📄 Certificates
  certs: [
    {
      title: String,
      issuer: String,
      date: Date,
      file: String // certificate filename or base64
    }
  ],

  // 🌐 Languages
  languages: [
    {
      name: String,
      proficiency: String
    }
  ],

  // 💼 Experience
  work: [
    {
      title: String,
      company: String,
      start: Date,
      end: Date,
      desc: String
    }
  ],
  mobile: String,
  profileLink: String,
  about: String

});
const Learner = mongoose.model('Learner', LearnerSchema);

const employerSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String,
  gender: String,
  dob: String,
  jobs: [{
    id: String,
    title: String,
    desc: String,
    skills: String,
    qualification: String,
    experience: String,
    salary: String,
    link: String,
    status: String,
    postedOn: Date,
    applicants: [{
      name: String,
      email: String,
      profileLink: String, // e.g., "/learner_profile.html?email=..."
      appliedOn: Date
    }]
  }]
});

const Employer=mongoose.model('Employer',employerSchema);


const testSubmissionSchema = new mongoose.Schema({
  email: String,
  domain: String,
  skill: String,
  score: Number,
  total: Number,
  answers: [mongoose.Schema.Types.Mixed],
  timestamp: String
});

const taketest= mongoose.model('TestSubmission', testSubmissionSchema);



// Multer setup for profile pictures and certificates
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'certificate' ? 'uploads/certificates' : 'uploads/profiles';
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${file.originalname}`;
    cb(null, unique);
  }
});

// Create upload folders if not exist
['uploads/profilePics', 'uploads/certificates'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Storage engines
const profileStorage = multer.diskStorage({
  destination: 'uploads/profilePics',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.params.email}_profile${ext}`);
  }
});

const certificateStorage = multer.diskStorage({
  destination: 'uploads/certificates',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = file.originalname.replace(/\s+/g, '_');
    cb(null, `${Date.now()}_${name}`);
  }
});

// Uploaders
const uploadProfilePic = multer({ storage: profileStorage });
const uploadCertificate = multer({ storage: certificateStorage });

const upload = multer({ storage });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------------- Routes ----------------

// Serve home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Register learner
app.post('/api/learners/register', async (req, res) => {
  try {
    const { firstName, lastName, dob, email, password, mobile } = req.body;

    if (!firstName || !lastName || !email || !password || !mobile) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await Learner.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10); // ✅ Secure password

    const newLearner = new Learner({
      firstName,
      lastName,
      email,
      password: hashedPassword, // ✅ Save hashed password
      mobile
    });

    await newLearner.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Server error" });
  }
});


//Employer register
app.post('/api/employers/register', async (req, res) => {
  try {
    const { firstName, lastName, dob, gender, email, password, jobPosition, company } = req.body;

    if (!firstName || !lastName || !email || !password || !jobPosition || !company) {
      return res.status(400).json({ error: "All required fields must be filled" });
    }

    const existing = await Employer.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10); // ✅ Secure password

    const newEmployer = new Employer({
      firstName, lastName, dob, gender, email, password:hashedPassword, jobPosition, company
    });

    await newEmployer.save();
    res.status(201).json({ message: "Registered successfully" });

  } catch (err) {
    console.error("Employer Register Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

//learner login
app.post('/api/learners/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const learner = await Learner.findOne({ email });

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const match = await bcrypt.compare(password, learner.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    res.json({ message: "Login successful", email: learner.email });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error during login" });
  }
});


//Employer login
app.post('/api/employers/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const employer = await Employer.findOne({ email });

    if (!employer) return res.status(400).json({ message: "User not found." });
    const match=await bcrypt.compare(password, employer.password);
     if (!match) return res.status(401).json({ message: "Incorrect password." });

    res.json({ message: "Login successful", email: employer.email });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

//onboard learner
// Learner onboarding - backend
app.post('/api/learners/onboard', async (req, res) => {
  try {
    const {
      email,            // Make sure this is passed in the payload!
      profilePic,
      personalInfo,
      education,
      sector,
      domains,
      experience
    } = req.body;

    // 🔍 Validate
    if (!email) return res.status(400).json({ error: "Email is required" });

    const learner = await Learner.findOne({ email });
    if (!learner) return res.status(404).json({ error: "Learner not found" });

    // 📥 Update learner data
    learner.profilePic = profilePic || learner.profilePic;
    learner.dob = personalInfo?.dob || learner.dob;
    learner.education = education || learner.education;
    learner.sector = sector || learner.sector;
    learner.domains = Array.isArray(domains) ? domains : learner.domains;
    learner.experience = experience || learner.experience;

    await learner.save();

    res.json({ message: "Onboarding complete" });
  } catch (err) {
    console.error("❌ Onboarding Error:", err);
    res.status(500).json({ error: "Server error during onboarding" });
  }
});


// GET learner profile
app.get('/api/learner/:email', async (req, res) => {
  try {
    const learner = await Learner.findOne({ email: req.params.email });
    if (!learner) return res.status(404).json({ message: 'Not found' });
    res.json(learner);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put("/api/learner/:email", async (req, res) => {
  try {
    const email = req.params.email;
    const updatedLearner = await Learner.findOneAndUpdate(
      { email },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(updatedLearner);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// UPDATE base info
app.put('/:email/profile', async (req, res) => {
  const updated = await Learner.findOneAndUpdate(
    { email: req.params.email },
    { $set: req.body },
    { new: true, upsert: true }
  );
  res.json(updated);
});

// POST - Upload profilePic

app.put('/api/learner/:email/uploadProfilePic', async (req, res) => {
  try {
    console.log("BODY RECEIVED:", req.body); // Debug incoming body

    const { imageBase64 } = req.body;
    if (!imageBase64 || !imageBase64.startsWith("data:image/")) {
      return res.status(400).send("Invalid or missing image data");
    }

    const updatedLearner = await Learner.findOneAndUpdate(
      { email: req.params.email },
      { profilePic: imageBase64 },
      { new: true }
    );

    if (!updatedLearner) {
      return res.status(404).send("Learner not found");
    }

    res.json({ message: "Profile picture updated", profilePic: updatedLearner.profilePic });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).send("Server error");
  }
});

// POST - Upload certificate and add to learner's list
// Ensure multer middleware `uploadCertificate` is imported/defined properly
app.post(
  '/api/learner/:email/uploadCertificate',
  uploadCertificate.single('certificate'),
  async (req, res) => {
    try {
      console.log('File and body:', req.file, req.body);

      const learner = await Learner.findOne({ email: req.params.email });
      if (!learner) return res.status(404).json({ error: 'Learner not found' });

      const { title, issuer, date } = req.body;
      const fileUrl = `/uploads/certificates/${req.file.filename}`;

      learner.certs = learner.certs || [];
      learner.certs.push({ title, issuer, date, file: fileUrl });

      await learner.save();
      res.json({ message: 'Certificate saved', fileUrl });
    } catch (err) {
      console.error('Error saving certificate:', err);
      res.status(500).json({ error: 'Error uploading certificate', details: err.message });
    }
  }
);



// Post a new job
app.post('/api/employers/:email/jobs', async (req, res) => {
  const { title, desc, skills, qualification, experience, salary, link, status } = req.body;

  try {
    const employer = await Employer.findOne({ email: req.params.email });
    if (!employer) return res.status(404).json({ error: 'Employer not found' });

    const job = {
      id: Date.now().toString(), // Clean unique ID
      title,
      desc,
      skills,
      qualification,
      experience,
      salary,
      link,
      status: status || 'active',
      postedOn: new Date(),
      applicants: [] // Important for later
    };

    employer.jobs = employer.jobs || [];
    employer.jobs.push(job);
    await employer.save();

    res.status(201).json(job);
  } catch (err) {
    console.error('Error posting job:', err);
    res.status(500).json({ error: 'Server error posting job' });
  }
});


//fetch jobs
app.get('/api/employers/:email/jobs', async (req, res) => {
  const emp = await Employer.findOne({ email: req.params.email });
  if (!emp) return res.status(404).json({ error: 'Not found' });
  res.json(emp.jobs || []);
});

//update job
app.put('/api/employers/:email/jobs/:jobId', async (req, res) => {
  const { email, jobId } = req.params;
  const updatedData = req.body;

  try {
    const employer = await Employer.findOne({ email });

    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    const jobIndex = employer.jobs.findIndex(job => job.id === jobId);
    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    employer.jobs[jobIndex] = {
      ...employer.jobs[jobIndex],
      ...updatedData
    };

    await employer.save();
    res.json({ message: 'Job updated successfully', job: employer.jobs[jobIndex] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error while updating job' });
  }
});

//delete job
app.delete('/api/employers/:email/jobs/:jobId', async (req, res) => {
  const { email, jobId } = req.params;

  try {
    const employer = await Employer.findOne({ email });

    if (!employer) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    const jobIndex = employer.jobs.findIndex(job => job.id === jobId);
    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    employer.jobs.splice(jobIndex, 1);
    await employer.save();

    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error while deleting job' });
  }
});

//view job applicants
app.get('/api/employers/:email/jobs/:jobId/applicants', async (req, res) => {
  const { email, jobId } = req.params;

  try {
    const employer = await Employer.findOne({ email });

    if (!employer) return res.status(404).json({ error: 'Employer not found' });

    const job = employer.jobs.find(j => j.id === jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    res.json({ applicants: job.applicants || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching applicants' });
  }
});


// GET questions for domain/skill/user
app.get('/api/questions', async (req, res) => {
  const { domain, skill } = req.query;

  console.log("➡️ Fetching questions for:", domain, skill);

  try {
    const query = {
      domain: { $regex: new RegExp(domain, "i") },
      skill: { $regex: new RegExp(skill, "i") }
    };

    console.log("🔍 Running query:", query);

    const questions = await db.collection('questions').find(query).toArray();

    console.log(`✅ Fetched questions: ${questions.length}`);
    res.json(questions);

  } catch (err) {
    console.error("❌ Error fetching questions:", err);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});


// Update skill percentage and verification
app.put('/api/learner/:email/update-skill', async (req, res) => {
  const { email } = req.params;
  const { skill, domain, percentage } = req.body;
  const verified = percentage >= 0;

  try {
    const learner = await Learner.findOne({ email });

    if (!learner) {
      return res.status(404).json({ message: 'Learner not found' });
    }

    if (!learner.skills) learner.skills = [];

    const existingSkill = learner.skills.find(
  s => s.name.toLowerCase() === skill.toLowerCase() && s.domain === domain
);


    if (existingSkill) {
      existingSkill.percentage = percentage;
      existingSkill.verified = verified;
    } else {
      learner.skills.push({
        name: skill,
        domain,
        percentage,
        verified
      });
    }

    await learner.save();
    res.json({ message: 'Skill updated successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Optional: Handle test submission logging
app.post('/api/test-submission', (req, res) => {
  console.log("Test submission received:", req.body);
  // You can store this in DB if needed
  res.json({ message: 'Test submitted successfully' });
});


// GET all employers and their jobs
app.get('/api/employers', async (req, res) => {
  try {
    const employers = await Employer.find({}, {
      firstName: 1,
      lastName: 1,
      email: 1,
      jobs: 1
    });
    res.json(employers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post("/api/employers/:email/jobs/:jobId/apply", async (req, res) => {
  const { email, jobId } = req.params;
  const { name, learnerEmail, profileLink } = req.body;

  try {
    const employer = await Employer.findOne({ email });
    if (!employer) {
      return res.status(404).json({ message: "Employer not found" });
    }

    const job = employer.jobs.find(j => j.id === jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // prevent duplicate applications
    const alreadyApplied = job.applicants.some(app => app.email === learnerEmail);
    if (alreadyApplied) {
      return res.status(409).json({ message: "You already applied for this job" });
    }

    job.applicants.push({
      name,
      email: learnerEmail,
      profileLink,
      appliedOn: new Date()
    });

    await employer.save();
    res.json({ message: "Application submitted successfully" });
  } catch (err) {
    console.error("Error applying to job:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/employers/:email/jobs/:jobId/apply", async (req, res) => {
  const { email, jobId } = req.params;
  const { learnerEmail } = req.body;

  try {
    const employer = await Employer.findOne({ email });
    if (!employer) {
      return res.status(404).json({ message: "Employer not found" });
    }

    const job = employer.jobs.find(j => j.id === jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const beforeCount = job.applicants.length;
    job.applicants = job.applicants.filter(app => app.email !== learnerEmail);
    const afterCount = job.applicants.length;

    if (beforeCount === afterCount) {
      return res.status(404).json({ message: "Application not found for this learner" });
    }

    await employer.save();
    res.json({ message: "Application withdrawn successfully" });
  } catch (err) {
    console.error("Error withdrawing application:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// ---------------- Start Server ----------------

async function startServer() {
  try {
    await client.connect();
    db = client.db('test'); // Connect to your DB
    console.log("✅ MongoDB connected");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err);
  }
}

startServer();
