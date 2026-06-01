import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  const admins = (process.env.ADMIN_USER_IDS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!req.user || !admins.includes(req.user.sub)) {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
}

router.use(authenticate, requireAdmin);

router.get('/reports', async (req: AuthRequest, res: Response) => {
  const status = (req.query.status as string) ?? 'open';
  const { data, error } = await supabase
    .from('reports')
    .select('*, reporter:users!reports_reporter_id_fkey(display_name,email), target:users!reports_target_id_fkey(display_name,email)')
    .eq('status', status)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) { res.status(500).json({ error: 'Failed to fetch reports' }); return; }
  res.json({ reports: data ?? [] });
});

router.patch('/reports/:id', async (req: AuthRequest, res: Response) => {
  const schema = z.object({ status: z.enum(['reviewing', 'resolved', 'dismissed']) });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid status' }); return; }

  const update: Record<string, unknown> = { status: parse.data.status };
  if (parse.data.status === 'resolved' || parse.data.status === 'dismissed') {
    update.resolved_at = new Date().toISOString();
  }

  const { error } = await supabase.from('reports').update(update).eq('id', req.params.id);
  if (error) { res.status(500).json({ error: 'Update failed' }); return; }
  res.json({ message: 'Report updated' });
});

router.get('/users/:id', async (req: AuthRequest, res: Response) => {
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', req.params.id)
    .single();
  if (error || !user) { res.status(404).json({ error: 'User not found' }); return; }

  const { data: reports } = await supabase
    .from('reports')
    .select('id, category, status, created_at')
    .or(`reporter_id.eq.${req.params.id},target_id.eq.${req.params.id}`)
    .order('created_at', { ascending: false });

  res.json({ user, reports: reports ?? [] });
});

router.post('/users/:id/suspend', async (req: AuthRequest, res: Response) => {
  await supabase
    .from('users')
    .update({ deleted_at: new Date().toISOString(), is_active: false })
    .eq('id', req.params.id);
  res.json({ message: 'User suspended' });
});

router.get('/stats', async (_req, res: Response) => {
  const [
    { count: totalUsers },
    { count: openReports },
    { count: activeUsers },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }).is('deleted_at', null),
    supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('is_active', true),
  ]);

  res.json({
    total_users: totalUsers ?? 0,
    active_users: activeUsers ?? 0,
    open_reports: openReports ?? 0,
  });
});

export default router;
