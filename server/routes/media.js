const express = require('express');
const router = express.Router();
const Media = require('../models/Media'); // Import our Media blueprint

// 🖼️ ROUTE 1: Add a Media URL to an Event Album (POST /api/media/upload)
router.post('/upload', async (req, res) => {
    try {
        const { url, eventId, userId, aiTags } = req.body;

        if (!url || !eventId || !userId) {
            return res.status(400).json({ message: 'URL, Event ID, and User ID are required' });
        }

        const newMedia = new Media({
            url,
            event: eventId,
            uploadedBy: userId,
            aiTags: aiTags || [] // If no AI tags are sent yet, default to an empty list
        });

        const savedMedia = await newMedia.save();
        res.status(201).json({ message: 'Media reference uploaded successfully! 🖼️', media: savedMedia });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during media upload' });
    }
});

// 🔍 ROUTE 2: Get all Media for a Specific Event (POST /api/media/event-gallery)
router.post('/event-gallery', async (req, res) => {
    try {
        const { eventId } = req.body;
        // Find all media items matching this event ID
        const gallery = await Media.find({ event: eventId }).populate('uploadedBy', 'name');
        res.status(200).json(gallery);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching gallery' });
    }
});

// ❤️ ROUTE 3: Like / Unlike a Photo (POST /api/media/like)
router.post('/like', async (req, res) => {
    try {
        const { mediaId, userId } = req.body;
        const media = await Media.findById(mediaId);

        if (!media) return res.status(404).json({ message: 'Media not found' });

        // Check if user already liked it
        const index = media.likes.indexOf(userId);
        if (index === -1) {
            media.likes.push(userId); // Like
            await media.save();
            return res.status(200).json({ message: 'Photo liked! ❤️', likesCount: media.likes.length });
        } else {
            media.likes.splice(index, 1); // Unlike
            await media.save();
            return res.status(200).json({ message: 'Photo unliked! 💔', likesCount: media.likes.length });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during like action' });
    }
});

// 💬 ROUTE 4: Add a Comment to a Photo (POST /api/media/comment)
router.post('/comment', async (req, res) => {
    try {
        const { mediaId, userId, text } = req.body;

        if (!text) return res.status(400).json({ message: 'Comment text cannot be empty' });

        const media = await Media.findById(mediaId);
        if (!media) return res.status(404).json({ message: 'Media not found' });

        // Add the comment object to the array
        media.comments.push({ user: userId, text });
        await media.save();

        res.status(200).json({ message: 'Comment posted successfully! 💬', comments: media.comments });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while commenting' });
    }
});

// 🗑️ ROUTE 5: Delete an Entire Media Post (DELETE /api/media/:mediaId)
router.delete('/:mediaId', async (req, res) => {
    try {
        const media = await Media.findById(req.params.mediaId);
        if (!media) return res.status(404).json({ message: 'Media not found' });

        await Media.findByIdAndDelete(req.params.mediaId);
        res.status(200).json({ message: 'Post removed successfully by Admin! 🗑️' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during media deletion' });
    }
});

// 🗑️ ROUTE 6: Delete a Specific Comment (DELETE /api/media/:mediaId/comment/:commentId)
router.delete('/:mediaId/comment/:commentId', async (req, res) => {
    try {
        const { mediaId, commentId } = req.params;
        const media = await Media.findById(mediaId);
        if (!media) return res.status(404).json({ message: 'Media not found' });

        // Filter out the unwanted comment
        media.comments = media.comments.filter(c => c._id.toString() !== commentId);
        await media.save();

        res.status(200).json({ message: 'Comment moderation complete! Removed. 🗑️' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during comment deletion' });
    }
});

module.exports = router;