export type CustomerStatus = '潜在成交' | '已成交' | '未成交';

export type Customer = {
  id: string;
  merchant_id: string;
  name: string;
  phone: string | null;
  wechat: string | null;
  source_channel: string | null;
  status: CustomerStatus;
  notes: string | null;
  image_url: string | null;
  created_at: string;
};
