const mongoose = require('mongoose');

// Define the blueprint structure for an Event Album
const eventSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        trim: true // Examples: 'Workshop', 'Party', 'Cultural Fest'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId, // Links directly to a User's ID
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Event', eventSchema);