import mongoose from 'mongoose';
import { STATUSES, PRIORITIES, AREAS } from '../validation/issue.js';
const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, default: '', trim: true, maxlength: 1500 },
  assignee: { type: String, default: '', trim: true, maxlength: 60 },
  status: { type: String, enum: STATUSES, default: 'Open' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  area: { type: String, enum: AREAS, default: 'Other' }
}, { timestamps: true, versionKey: false });
issueSchema.index({ status: 1, createdAt: -1 });
export default mongoose.models.Issue || mongoose.model('Issue', issueSchema);
