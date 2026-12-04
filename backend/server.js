import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Ticket from './models/Ticket.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let isMongoConnected = false;
let memoryTickets = [
  {
    _id: 't-101',
    title: 'Projector HDMI port flickering in Lab 302',
    category: 'Lab Equipment',
    description: 'During presentations the visual disconnects intermittently.',
    location: 'Lab 302, 3rd Floor',
    studentName: 'Shivani Gupta',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    _id: 't-102',
    title: 'Water cooler not chilling water',
    category: 'Hostel Facility',
    description: 'The unit on the second floor dispenses warm water.',
    location: 'Block B Hostel',
    studentName: 'Amit Verma',
    status: 'Pending',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    _id: 't-103',
    title: 'Ceiling fan rattling during lectures',
    category: 'Classroom Infrastructure',
    description: 'Fan near the window produces squeaking sound at top speed.',
    location: 'Room 105',
    studentName: 'Priya Sharma',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

if (process.env.MONGO_URI && process.env.MONGO_URI.trim() !== '') {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      isMongoConnected = true;
      console.log('✅ Connected to MongoDB Atlas successfully!');
    })
    .catch((err) => {
      console.warn('⚠️ Atlas connection failed, continuing with in-memory mode:', err.message);
    });
} else {
  console.log('ℹ️ Running in memory mode. Add MONGO_URI in .env to link live database.');
}

// 1. GET ALL TICKETS
app.get('/api/tickets', async (req, res) => {
  try {
    if (isMongoConnected) {
      const tickets = await Ticket.find().sort({ createdAt: -1 });
      return res.json(tickets);
    }
    return res.json([...memoryTickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. CREATE NEW TICKET
app.post('/api/tickets', async (req, res) => {
  try {
    const { title, category, description, location, studentName } = req.body;
    if (!title || !description || !studentName) {
      return res.status(400).json({ error: 'Title, description, and student name are required' });
    }

    if (isMongoConnected) {
      const ticket = await Ticket.create({
        title,
        category: category || 'General',
        description,
        location: location || 'Main Campus',
        studentName,
        status: 'Pending'
      });
      return res.status(201).json(ticket);
    }

    const newTicket = {
      _id: 't-' + Date.now(),
      title,
      category: category || 'General',
      description,
      location: location || 'Main Campus',
      studentName,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    memoryTickets.unshift(newTicket);
    res.status(201).json(newTicket);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. UPDATE TICKET STATUS (Admin Only)
app.put('/api/tickets/:id', async (req, res) => {
  try {
    const { status, role } = req.body;
    const { id } = req.params;

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied: Only administrators can update ticket status.' });
    }

    if (!['Pending', 'In Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    if (isMongoConnected) {
      const updated = await Ticket.findByIdAndUpdate(id, { status }, { new: true });
      if (!updated) return res.status(404).json({ error: 'Ticket not found' });
      return res.json(updated);
    }

    const t = memoryTickets.find((x) => x._id === id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    t.status = status;
    res.json(t);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE TICKET
app.delete('/api/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected) {
      await Ticket.findByIdAndDelete(id);
      return res.json({ message: 'Ticket deleted successfully', id });
    }

    memoryTickets = memoryTickets.filter((x) => x._id !== id);
    res.json({ message: 'Ticket deleted successfully', id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// START SERVER
app.listen(PORT, () => {
  console.log(`🚀 CivicDesk backend listening on http://localhost:5000`);
});