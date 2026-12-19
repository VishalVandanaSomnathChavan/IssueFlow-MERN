export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const AREAS = ['Frontend', 'Backend', 'Database', 'Testing', 'Other'];
export class ApiError extends Error {
  constructor(status, message, fields = undefined) {
    super(message); this.status = status; this.fields = fields;
  }
}

const spec = {
  title: { min: 3, max: 100 },
  description: { min: 0, max: 1500 },
  assignee: { min: 0, max: 60 },
  status: { choices: STATUSES },
  priority: { choices: PRIORITIES },
  area: { choices: AREAS },
};
const defaults = {description: '', assignee: '', status: 'Open', priority: 'Medium', area: 'Other'};

export function validateIssue(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'Request must be a JSON object.');
  }
  const fields = Object.create(null);
  const result = { ...(partial ? {} : defaults) };
  for (const key of Object.keys(input)) {
    if (!Object.hasOwn(spec, key)) { fields[key] = 'Unknown field.'; continue; }
    const rule = spec[key];
    if (typeof input[key] !== 'string') { fields[key] = 'Must be text.'; continue; }
    const value = input[key].trim();
    if (rule.choices && !rule.choices.includes(value)) fields[key] = 'Choose a valid value.';
    else if (rule.min !== undefined && (value.length < rule.min || value.length > rule.max)) fields[key] = 'Must be ' + rule.min + '–' + rule.max + ' characters.';
    else result[key] = value;
  }
  if (!partial && !Object.hasOwn(input, 'title')) fields.title = 'Title is required.';
  if (Object.keys(fields).length) throw new ApiError(400, 'Please correct the highlighted fields.', fields);
  if (partial && Object.keys(result).length === 0) throw new ApiError(400, 'Provide at least one field to update.');
  return result;
}
export function validateId(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new ApiError(400, 'Invalid issue ID.');
  return id;
}
export function validateQuery(query) {
  const result = {};
  for (const key of Object.keys(query)) {
    if (!['q', 'status', 'priority', 'area'].includes(key)) throw new ApiError(400, 'Unknown filter: ' + key);
    if (typeof query[key] !== 'string') throw new ApiError(400, 'Filter must be text: ' + key);
    const value = query[key].trim();
    if (key === 'q') {
      if (value.length > 100) throw new ApiError(400, 'Search text is too long.');
      if (value) result.q = value;
    } else if (value) {
      if (!spec[key].choices.includes(value)) throw new ApiError(400, 'Invalid filter: ' + key);
      result[key] = value;
    }
  }
  return result;
}
