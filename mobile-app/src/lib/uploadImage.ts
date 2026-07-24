import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';

export async function uploadCustomerImage(uri: string, userId: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const reader = new FileReader();

  const base64 = await new Promise<string>((resolve, reject) => {
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const result = String(reader.result ?? '');
      resolve(result.split(',')[1] ?? result);
    };
    reader.readAsDataURL(blob);
  });

  const extension = uri.split('.').pop()?.split('?')[0] || 'jpg';
  const path = `${userId}/${Date.now()}.${extension}`;
  const { error } = await supabase.storage
    .from('customer-images')
    .upload(path, decode(base64), { contentType: blob.type || 'image/jpeg', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('customer-images').getPublicUrl(path);
  return data.publicUrl;
}
