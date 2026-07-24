import type { NextFunction, Request, Response } from 'express';
import { createUserSupabaseClient, supabase } from '../lib/supabase';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Missing Bearer token' });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.user = data.user;
  req.accessToken = token;
  req.supabase = createUserSupabaseClient(token);
  return next();
}
