import { NextResponse } from 'next/server';
import { isDbConfigured, query } from '../../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ configured: false, categories: [], brands: [], sellers: [] });
  try {
    const [categories, brands, sellers] = await Promise.all([
      query("SELECT id,name,slug FROM categories WHERE status='active' ORDER BY sort_order,name"),
      query("SELECT id,name,slug FROM brands WHERE status='active' ORDER BY sort_order,name"),
      query("SELECT id,store_name FROM sellers WHERE status='approved' ORDER BY store_name").catch(() => []),
    ]);
    return NextResponse.json({ configured: true, categories, brands, sellers });
  } catch (e) {
    return NextResponse.json({ configured: true, error: e instanceof Error ? e.message : 'DB error', categories: [], brands: [], sellers: [] }, { status: 500 });
  }
}
