const mongoose = require('mongoose');

const employerSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  dob: String,
  gender: String,
  email: { type: String, unique: true },
  password: String,
  jobPosition: String,
  company: String
});

module.exports = mongoose.model('Employer', employerSchema);
