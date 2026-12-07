import { getSupabaseAdmin } from './supabase';

export interface Product {
  id?: string;
  name: string;
  category: string;
  description: string;
  image_url: string;
  created_at?: string;
}

export function generateProductId(): string {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `prod-${Date.now()}-${suffix}`;
}

export async function getAllProducts(category?: string | null): Promise<Product[]> {
  const db = getSupabaseAdmin();
  let query = db
    .from('products')
    .select('id, name, category, description, image_url, created_at')
    .order('created_at', { ascending: false });

  if (category && category.trim()) {
    query = query.eq('category', category.trim());
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`[ProductsStore] Failed to fetch products from Supabase: ${error.message}`);
  }

  return (data || []) as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('products')
    .select('id, name, category, description, image_url, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`[ProductsStore] Failed to fetch product "${id}": ${error.message}`);
  }

  return (data as Product) || null;
}

export async function createProduct(input: {
  id?: string;
  name: string;
  category: string;
  description?: string | null;
  image_url?: string | null;
}): Promise<Product> {
  const db = getSupabaseAdmin();
  const id = input.id?.trim() || generateProductId();
  const defaultImage = '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg';

  const { data, error } = await db
    .from('products')
    .insert([
      {
        id,
        name: input.name.trim(),
        category: input.category.trim(),
        description: input.description?.trim() || '',
        image_url: input.image_url?.trim() || defaultImage,
      },
    ])
    .select('id, name, category, description, image_url, created_at')
    .single();

  if (error || !data) {
    throw new Error(`[ProductsStore] Failed to insert product: ${error?.message || 'No row returned'}`);
  }

  return data as Product;
}

export async function updateProductById(
  id: string,
  updates: Partial<Pick<Product, 'name' | 'category' | 'description' | 'image_url'>>
): Promise<Product | null> {
  const db = getSupabaseAdmin();
  const updateData: Record<string, string> = {};

  if (updates.name !== undefined) updateData.name = updates.name.trim();
  if (updates.category !== undefined) updateData.category = updates.category.trim();
  if (updates.description !== undefined) updateData.description = updates.description.trim();
  if (updates.image_url !== undefined) updateData.image_url = updates.image_url.trim();

  if (Object.keys(updateData).length === 0) {
    throw new Error('[ProductsStore] No valid fields provided for update');
  }

  const { data, error } = await db
    .from('products')
    .update(updateData)
    .eq('id', id)
    .select('id, name, category, description, image_url, created_at')
    .maybeSingle();

  if (error) {
    throw new Error(`[ProductsStore] Failed to update product "${id}": ${error.message}`);
  }

  return (data as Product) || null;
}

export async function deleteProductById(id: string): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('products')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(`[ProductsStore] Failed to delete product "${id}": ${error.message}`);
  }

  return Boolean(data && data.length > 0);
}
