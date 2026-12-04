import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Lab Equipment', 'Classroom Infrastructure', 'Hostel Facility', 'Library', 'Campus Wi-Fi', 'General'],
      default: 'General'
    },
    description: { type: String, required: true },
    location: { type: String, default: 'Main Campus' },
    studentName: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Ticket', ticketSchema);
