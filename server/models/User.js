const mongoose = require('mongoose');

// Define the blueprint structure for a User account
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true, // Prevents two users from signing up with the same email
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['Admin', 'Photographer', 'Club Member', 'Viewer'], // Only allows these specific roles
        default: 'Viewer' // If someone joins without a role, they are a basic Viewer by default
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Export the blueprint so our backend routes can use it later
module.exports = mongoose.model('User', userSchema);