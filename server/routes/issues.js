import { Router } from 'express';
import { ApiError, validateId, validateIssue, validateQuery } from '../validation/issue.js';
export function createIssueRouter(repository) {
  const router = Router();
  const notFound = () => new ApiError(404, 'Issue not found.');
  router.get('/', async (req, res) => res.json({ data: await repository.list(validateQuery(req.query)) }));
  router.get('/:id', async (req, res) => {
    const issue = await repository.get(validateId(req.params.id));
    if (!issue) throw notFound();
    res.json({ data: issue });
  });
  router.post('/', async (req, res) => {
    const issue = await repository.create(validateIssue(req.body));
    res.status(201).json({ data: issue });
  });
  router.patch('/:id', async (req, res) => {
    const id = validateId(req.params.id);
    const issue = await repository.update(id, validateIssue(req.body, { partial: true }));
    if (!issue) throw notFound();
    res.json({ data: issue });
  });
  router.delete('/:id', async (req, res) => {
    if (!await repository.remove(validateId(req.params.id))) throw notFound();
    res.status(204).end();
  });
  return router;
}
