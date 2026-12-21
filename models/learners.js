const mongoose = require('mongoose');

const learnerSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: String,
  profilePic: String, // base64 string
  description: String,
  phone: String,
  password: String, // hashed
  skills: [
    {
      name: String,
      verified: { type: Boolean, default: false }
    }
  ],
  certs: [
    {
      name: String,
      org: String,
      file: String // certificate filename or base64
    }
  ],
  languages: [
    {
      name: String,
      proficiency: String
    }
  ],
  experience: [
    {
      title: String,
      company: String,
      start: Date,
      end: Date,
      desc: String
    }
  ],
  education: [
    {
      degree: String,
      school: String,
      start: String,
      end: String
    }
  ]
});

const Learner = mongoose.model('Learner', LearnerSchema);
module.exports = Learner;