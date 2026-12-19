import Issue from '../models/Issue.js';
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toIssue = (value) => {
  if (!value) return null;
  const obj = typeof value.toObject === 'function' ? value.toObject() : value;
  const { _id, ...rest } = obj;
  return { id: String(_id), ...rest };
};
export function createMongoIssueRepository(Model = Issue) {
  return {
    async list(filters = {}) {
      const { q, ...conditions } = filters;
      if (q) {
        const regex = new RegExp(escapeRegex(q), 'i');
        conditions.$or = [{ title: regex }, { description: regex }, { assignee: regex }];
      }
      const records = await Model.find(conditions).sort({ createdAt: -1, _id: -1 }).lean();
      return records.map(toIssue);
    },
    async get(id) { return toIssue(await Model.findById(id).lean()); },
    async create(issue) { return toIssue(await Model.create(issue)); },
    async update(id, changes) {
      return toIssue(await Model.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true }).lean());
    },
    async remove(id) { return Boolean(await Model.findByIdAndDelete(id)); },
  };
}
