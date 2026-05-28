const express = require('express');
const router = express.Router();
const Event = require('../models/Event'); // Import our Event blueprint

// 📅 ROUTE 1: Create a new Event Album (POST /api/events)
router.post('/', async (req, res) => {
    try {
        const { name, description, category, createdBy } = req.body;

        // 1. Basic validation to make sure fields aren't empty
        if (!name || !description || !category || !createdBy) {
            return res.status(400).json({ message: 'All fields are required to create an event' });
        }

        // 2. Create and save the new event album
        const newEvent = new Event({
            name,
            description,
            category,
            createdBy // For now, we manually pass the User ID who made it
        });

        const savedEvent = await newEvent.save();
        res.status(201).json({ message: 'Event Album created successfully! 📸', event: savedEvent });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while creating event' });
    }
});

// 🔍 ROUTE 2: Get all Event Albums (GET /api/events)
router.post('/list', async (req, res) => {
    try {
        // Fetch all events from the database and sort them by newest first
        const events = await Event.find().sort({ createdAt: -1 });
        res.status(200).json(events);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching events' });
    }
});

module.exports = router;