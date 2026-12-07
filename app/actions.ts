"use server";

import { requireAdminAuth } from './lib/adminAuth';
import { sendInquiryNotificationEmails } from './lib/mailer';
import { dispatchWhatsAppAlert } from './lib/whatsapp';
import { getAllInquiries, addInquiry, type StoredInquiry } from './lib/inquiriesStore';
import {
  getAllProducts,
  createProduct,
  deleteProductById,
  type Product,
} from './lib/productsStore';

export type Inquiry = StoredInquiry;
export type { Product };

export async function submitInquiry(formData: FormData) {
  const name = (formData.get('name') as string)?.trim();
  const email = (formData.get('email') as string)?.trim();
  const phone = (formData.get('phone') as string)?.trim() || '';
  const company = (formData.get('company') as string)?.trim() || '';
  const country = (formData.get('country') as string)?.trim() || '';
  const category = (formData.get('category') as string)?.trim() || '';
  const quantity = (formData.get('quantity') as string)?.trim() || '';
  const subject = (formData.get('subject') as string)?.trim() || category || 'General Inquiry';
  const details = ((formData.get('details') || formData.get('message') || '') as string).trim();

  if (!name || !email || !details) {
    return { error: 'Please fill in all required fields (Name, Email, Details/Message).' };
  }

  let saved: StoredInquiry;
  try {
    saved = await addInquiry({
      name,
      email,
      phone,
      whatsapp: phone,
      company,
      country,
      category: subject,
      quantity,
      subject,
      details,
    });
  } catch (saveErr: any) {
    console.error('Error saving inquiry to Supabase:', saveErr);
    return { error: saveErr?.message || 'Failed to save inquiry to database. Please try again.' };
  }

  // Trigger automated email dispatch (non-fatal if SMTP/Resend isn't configured)
  try {
    await sendInquiryNotificationEmails({
      name,
      email,
      phone,
      company,
      country,
      subject,
      details,
      inquiryId: saved.id,
    });
  } catch (mErr) {
    console.error('Non-fatal mailer error:', mErr);
  }

  // Trigger automated WhatsApp notification (non-fatal)
  try {
    await dispatchWhatsAppAlert({
      name,
      email,
      phone,
      company,
      country,
      subject,
      details,
      inquiryId: saved.id,
    });
  } catch (wErr) {
    console.error('Non-fatal WhatsApp alert error:', wErr);
  }

  return { success: true, id: saved.id };
}

export async function getInquiries(): Promise<Inquiry[]> {
  return getAllInquiries();
}

export async function getProducts(): Promise<Product[]> {
  return getAllProducts();
}

export async function addProduct(formData: FormData) {
  const authErr = await requireAdminAuth();
  if (authErr) {
    return { error: 'Unauthorized: Admin authentication required.' };
  }

  const name = (formData.get('name') as string)?.trim();
  const category = (formData.get('category') as string)?.trim();
  const description = (formData.get('description') as string)?.trim() || '';
  const image_url = (formData.get('image_url') as string)?.trim() || '';

  if (!name || !category) {
    return { error: 'Name and Category are required' };
  }

  try {
    const data = await createProduct({ name, category, description, image_url });
    return { success: true, data };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function deleteProduct(id: string) {
  const authErr = await requireAdminAuth();
  if (authErr) {
    return { error: 'Unauthorized: Admin authentication required.' };
  }

  try {
    await deleteProductById(id);
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}
