import { NextResponse } from 'next/server';
import { dbError, isDbConfigured, query } from '../../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ configured: false });
  try {
    const one = async (sql: string) => { const r = await query(sql).catch(() => []); return r[0] || {}; };
    const [revenue, orders, products, customers, sellers, pendingOrders, pendingSellers, commission, pendingPayouts, salesByDay, recentOrders, topProducts] = await Promise.all([
      one("SELECT COALESCE(SUM(total),0) AS v FROM orders WHERE status NOT IN ('cancelled','returned')"),
      one('SELECT COUNT(*) AS v FROM orders'),
      one('SELECT COUNT(*) AS v FROM products'),
      one('SELECT COUNT(*) AS v FROM customers'),
      one('SELECT COUNT(*) AS v FROM sellers'),
      one("SELECT COUNT(*) AS v FROM orders WHERE status='pending'"),
      one("SELECT COUNT(*) AS v FROM sellers WHERE status='pending'"),
      one('SELECT COALESCE(SUM(commission_amount),0) AS v FROM commissions'),
      one("SELECT COALESCE(SUM(amount),0) AS v FROM payouts WHERE status='pending'"),
      query(`SELECT DATE(created_at) AS day, COALESCE(SUM(total),0) AS total, COUNT(*) AS orders FROM orders
             WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) AND status NOT IN ('cancelled','returned')
             GROUP BY DATE(created_at) ORDER BY day ASC`).catch(() => []),
      query('SELECT id,order_number,customer_name,total,status,created_at FROM orders ORDER BY id DESC LIMIT 8').catch(() => []),
      query(`SELECT p.name, SUM(oi.quantity) AS sold, SUM(oi.total) AS revenue FROM order_items oi
             JOIN products p ON p.id=oi.product_id GROUP BY p.id,p.name ORDER BY sold DESC LIMIT 5`).catch(() => []),
    ]);
    return NextResponse.json({
      configured: true,
      stats: {
        revenue: Number(revenue.v || 0), orders: Number(orders.v || 0), products: Number(products.v || 0),
        customers: Number(customers.v || 0), sellers: Number(sellers.v || 0), pendingOrders: Number(pendingOrders.v || 0),
        pendingSellers: Number(pendingSellers.v || 0), commission: Number(commission.v || 0), pendingPayouts: Number(pendingPayouts.v || 0),
      },
      salesByDay, recentOrders, topProducts,
    });
  } catch (e) { return NextResponse.json({ configured: true, error: dbError(e) }, { status: 500 }); }
}
