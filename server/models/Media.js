const mongoose = require('mongoose');

// Define the blueprint structure for Photos/Videos
const mediaSchema = new mongoose.Schema({
    url: {
        type: String, // The web link where the image/video is physically stored
        required: true
    },
    event: {
        type: mongoose.Schema.Types.ObjectId, // Connects this photo to a specific Event ID
        ref: 'Event',
        required: true
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId, // Connects this photo to the User ID who uploaded it
        ref: 'User',
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId, // Array of User IDs who liked this photo
        ref: 'User'
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId, // User ID of the commenter
            ref: 'User',
            required: true
        },
        text: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    aiTags: [{
        type: String // Automatically generated keywords to make images searchable
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Media', mediaSchema);