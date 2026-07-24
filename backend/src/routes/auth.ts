import { Router } from 'express';
import { supabase } from '../lib/supabase';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { account, email, phone, password } = req.body ?? {};
  const loginId = String(account ?? email ?? phone ?? '').trim();

  if (!loginId || !password) {
    return res.status(400).json({ error: 'account/email/phone and password are required' });
  }

  const credentials = loginId.includes('@')
    ? { email: loginId, password: String(password) }
    : { phone: loginId, password: String(password) };

  const { data, error } = await supabase.auth.signInWithPassword(credentials);
  if (error || !data.session) {
    return res.status(401).json({ error: error?.message ?? 'Login failed' });
  }

  return res.json({
    token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
    user: data.user,
  });
});
