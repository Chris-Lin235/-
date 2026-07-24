import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });
const statuses = new Set(['潜在成交', '已成交', '未成交']);
const imageTypes = new Set(['chat_screenshot', 'profile']);

type CustomerRow = {
  id: string;
  merchant_id: string;
  name: string;
  phone: string | null;
  wechat: string | null;
  source_channel: string | null;
  status: string;
  product_interest: string | null;
  notes: string | null;
  image_url: string | null;
  created_at: string;
};

function toCustomerResponse(customer: CustomerRow) {
  return {
    id: customer.id,
    merchant_id: customer.merchant_id,
    name: customer.name,
    phone: customer.phone,
    wechat: customer.wechat,
    source: customer.source_channel,
    status: customer.status,
    product_interest: customer.product_interest,
    remark: customer.notes,
    image_url: customer.image_url,
    created_at: customer.created_at,
  };
}

export const customersRouter = Router();
customersRouter.use(requireAuth);

customersRouter.post('/', async (req, res) => {
  const { name, phone, wechat, source, status = '潜在成交', product_interest, remark } = req.body ?? {};
  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });
  if (!statuses.has(status)) return res.status(400).json({ error: 'invalid status' });

  const { data, error } = await req.supabase!.from('customers').insert({
    merchant_id: req.user!.id,
    name: name.trim(),
    phone: phone?.trim() || null,
    wechat: wechat?.trim() || null,
    source_channel: source?.trim() || null,
    status,
    product_interest: product_interest?.trim() || null,
    notes: remark?.trim() || null,
  }).select('*').single<CustomerRow>();

  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json({ customer: toCustomerResponse(data) });
});

customersRouter.get('/', async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const pageSize = Math.min(Math.max(Number(req.query.page_size ?? 20), 1), 100);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const status = req.query.status ? String(req.query.status) : undefined;

  if (status && !statuses.has(status)) return res.status(400).json({ error: 'invalid status' });

  let query = req.supabase!.from('customers').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(from, to);
  if (status) query = query.eq('status', status);

  const { data, error, count } = await query.returns<CustomerRow[]>();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ customers: (data ?? []).map(toCustomerResponse), pagination: { page, page_size: pageSize, total: count ?? 0 } });
});

customersRouter.get('/:id', async (req, res) => {
  const { data, error } = await req.supabase!.from('customers').select('*').eq('id', req.params.id).single<CustomerRow>();
  if (error) return res.status(404).json({ error: 'Customer not found' });
  return res.json({ customer: toCustomerResponse(data) });
});

customersRouter.put('/:id', async (req, res) => {
  const { name, phone, wechat, source, status, product_interest, remark } = req.body ?? {};
  if (status && !statuses.has(status)) return res.status(400).json({ error: 'invalid status' });
  if (name !== undefined && !String(name).trim()) return res.status(400).json({ error: 'name cannot be empty' });

  const updates: Record<string, string | null> = {};
  if (name !== undefined) updates.name = String(name).trim();
  if (phone !== undefined) updates.phone = String(phone).trim() || null;
  if (wechat !== undefined) updates.wechat = String(wechat).trim() || null;
  if (source !== undefined) updates.source_channel = String(source).trim() || null;
  if (status !== undefined) updates.status = String(status);
  if (product_interest !== undefined) updates.product_interest = String(product_interest).trim() || null;
  if (remark !== undefined) updates.notes = String(remark).trim() || null;

  const { data, error } = await req.supabase!.from('customers').update(updates).eq('id', req.params.id).select('*').single<CustomerRow>();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ customer: toCustomerResponse(data) });
});

customersRouter.post('/:id/images', upload.single('image'), async (req, res) => {
  const imageType = String(req.body?.type ?? 'profile');
  if (!imageTypes.has(imageType)) return res.status(400).json({ error: 'type must be chat_screenshot or profile' });
  if (!req.file) return res.status(400).json({ error: 'image file is required' });

  const { data: customer, error: customerError } = await req.supabase!.from('customers').select('id').eq('id', req.params.id).single();
  if (customerError || !customer) return res.status(404).json({ error: 'Customer not found' });

  const ext = req.file.originalname.split('.').pop() || 'jpg';
  const path = `${req.user!.id}/${req.params.id}/${Date.now()}.${ext}`;
  const { error: uploadError } = await req.supabase!.storage.from('customer-images').upload(path, req.file.buffer, {
    contentType: req.file.mimetype,
    upsert: false,
  });
  if (uploadError) return res.status(400).json({ error: uploadError.message });

  const { data: publicUrl } = req.supabase!.storage.from('customer-images').getPublicUrl(path);
  const { data, error } = await req.supabase!.from('customer_images').insert({
    customer_id: req.params.id,
    merchant_id: req.user!.id,
    type: imageType,
    storage_path: path,
    public_url: publicUrl.publicUrl,
  }).select('*').single();

  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json({ image: data });
});

customersRouter.get('/:id/images', async (req, res) => {
  const { data, error } = await req.supabase!.from('customer_images').select('*').eq('customer_id', req.params.id).order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ images: data ?? [] });
});
