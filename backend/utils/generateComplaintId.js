const crypto = require('crypto');
const Complaint = require('../models/Complaint');

const generateComplaintId = async () => {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomCode = crypto.randomInt(1000, 9999);
    const candidate = `CMP-${year}-${randomCode}`;
    const existing = await Complaint.findOne({ complaintId: candidate }).lean();
    if (!existing) {
      return candidate;
    }
  }
  return `CMP-${year}-${Date.now().toString().slice(-5)}`;
};

module.exports = { generateComplaintId };
