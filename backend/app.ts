import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { GoogleGenAI } from '@google/genai';
import { eq, desc, sql, gte, lte, and } from 'drizzle-orm';
import 'dotenv/config'

import { db } from './db';
import { receipts, items, type NewItem } from './db/schema';

const app = new Hono()

app.use('/api/*', cors())

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const RECEIPT_PROMPT = `Analisis struk belanja Indonesia ini. Ekstrak data dalam format JSON.

PENTING - Format angka Indonesia:
- Titik (.) adalah pemisah ribuan, BUKAN desimal
- Contoh: 37.730 = tiga puluh tujuh ribu tujuh ratus tiga puluh Rupiah
- Contoh: 176.110 = seratus tujuh puluh enam ribu seratus sepuluh Rupiah
- Semua harga dalam Rupiah (bilangan bulat), JANGAN gunakan desimal

Format output JSON:
{
    "nama_toko": "string",
    "tanggal": "YYYY-MM-DD",
    "total": number (dalam Rupiah, bilangan bulat),
    "items": [
        { 
            "nama": "string", 
            "harga": number (subtotal/harga akhir item dalam Rupiah, bilangan bulat), 
            "qty": number (bisa desimal untuk barang per kg)
        }
    ]
}

Catatan:
- Untuk barang per KG, gunakan subtotal sebagai "harga" (misal: 0.980 kg × 38.500 = 37.730, maka harga = 37730)
- Total harus sesuai dengan yang tertera di struk
- Jika ada diskon, gunakan total setelah diskon
- Pastikan format tanggal YYYY-MM-DD`;

// ============================================
// RECEIPT ANALYSIS & SAVE
// ============================================

app.post('/api/analyze', async (c) => {
    try {
        const body = await c.req.parseBody()
        const file = body['image']

        if (!file || !(file instanceof File)) {
            return c.json({ error: 'Gambar tidak ditemukan' }, 400)
        }

        const arrayBuffer = await file.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')

        const response = await genAI.models.generateContent({ 
            model: "gemini-2.5-flash",
            contents: [
                {
                    role: "user",
                    parts: [
                        { text: RECEIPT_PROMPT },
                        {
                            inlineData: {
                                mimeType: 'image/jpeg',
                                data: base64
                            }
                        }
                    ]
                }
            ],
            config: {
                responseMimeType: 'application/json'   
            }
        })

        const jsonString = response.text
        const data = JSON.parse(jsonString || '{}')

        const [newReceipt] = await db.insert(receipts).values({
            storeName: data.nama_toko || 'Unknown',
            date: data.tanggal || new Date().toISOString().split('T')[0],
            total: data.total || 0,
            rawData: jsonString,
        }).returning();

        if (data.items && Array.isArray(data.items)) {
            const itemsToInsert: NewItem[] = data.items.map((item: any) => ({
                receiptId: newReceipt.id,
                name: item.nama || 'Unknown Item',
                price: item.harga || 0,
                quantity: item.qty || 1,
                subtotal: (item.harga || 0) * (item.qty || 1),
            }));
            
            if (itemsToInsert.length > 0) {
                await db.insert(items).values(itemsToInsert);
            }
        }

        return c.json({
            success: true,
            receipt: newReceipt,
            data: data
        })
    } catch (error: any) {
        console.error('Error processing image:', error)
        return c.json({ error: error.message }, 500)
    }
})

// ============================================
// RECEIPTS CRUD
// ============================================

app.get('/api/receipts', async (c) => {
    try {
        const limit = parseInt(c.req.query('limit') || '50');
        const offset = parseInt(c.req.query('offset') || '0');
        const startDate = c.req.query('startDate');
        const endDate = c.req.query('endDate');

        const conditions = [];
        if (startDate) conditions.push(gte(receipts.date, startDate));
        if (endDate) conditions.push(lte(receipts.date, endDate));
        
        const result = await db.select()
            .from(receipts)
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .orderBy(desc(receipts.createdAt))
            .limit(limit)
            .offset(offset);

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching receipts:', error)
        return c.json({ error: error.message }, 500)
    }
})

app.get('/api/receipts/:id', async (c) => {
    try {
        const id = parseInt(c.req.param('id'));
        
        const receipt = await db.select().from(receipts).where(eq(receipts.id, id)).limit(1);
        
        if (receipt.length === 0) {
            return c.json({ error: 'Receipt not found' }, 404);
        }

        const receiptItems = await db.select().from(items).where(eq(items.receiptId, id));

        return c.json({
            ...receipt[0],
            items: receiptItems
        });
    } catch (error: any) {
        console.error('Error fetching receipt:', error)
        return c.json({ error: error.message }, 500)
    }
})

app.delete('/api/receipts/:id', async (c) => {
    try {
        const id = parseInt(c.req.param('id'));
        
        await db.delete(receipts).where(eq(receipts.id, id));

        return c.json({ success: true, message: 'Receipt deleted' });
    } catch (error: any) {
        console.error('Error deleting receipt:', error)
        return c.json({ error: error.message }, 500)
    }
})

// ============================================
// REPORTS
// ============================================

app.get('/api/reports/summary', async (c) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const now = new Date();
        const dayOfWeek = now.getDay();
        const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        const weekStart = new Date(now.setDate(diff)).toISOString().split('T')[0];
        
        const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

        const todayResult = await db.select({ 
            total: sql<number>`COALESCE(SUM(${receipts.total}), 0)`,
            count: sql<number>`COUNT(*)`
        }).from(receipts).where(eq(receipts.date, today));

        const weekResult = await db.select({ 
            total: sql<number>`COALESCE(SUM(${receipts.total}), 0)`,
            count: sql<number>`COUNT(*)`
        }).from(receipts).where(gte(receipts.date, weekStart));

        const monthResult = await db.select({ 
            total: sql<number>`COALESCE(SUM(${receipts.total}), 0)`,
            count: sql<number>`COUNT(*)`
        }).from(receipts).where(gte(receipts.date, monthStart));

        return c.json({
            today: {
                total: todayResult[0]?.total || 0,
                count: todayResult[0]?.count || 0
            },
            week: {
                total: weekResult[0]?.total || 0,
                count: weekResult[0]?.count || 0
            },
            month: {
                total: monthResult[0]?.total || 0,
                count: monthResult[0]?.count || 0
            }
        });
    } catch (error: any) {
        console.error('Error fetching summary:', error)
        return c.json({ error: error.message }, 500)
    }
})

app.get('/api/reports/daily', async (c) => {
    try {
        const days = parseInt(c.req.query('days') || '30');
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const startDateStr = startDate.toISOString().split('T')[0];

        const result = await db.select({
            date: receipts.date,
            total: sql<number>`SUM(${receipts.total})`,
            count: sql<number>`COUNT(*)`
        })
        .from(receipts)
        .where(gte(receipts.date, startDateStr))
        .groupBy(receipts.date)
        .orderBy(receipts.date);

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching daily report:', error)
        return c.json({ error: error.message }, 500)
    }
})

app.get('/api/reports/by-store', async (c) => {
    try {
        const days = parseInt(c.req.query('days') || '30');
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const startDateStr = startDate.toISOString().split('T')[0];

        const result = await db.select({
            storeName: receipts.storeName,
            total: sql<number>`SUM(${receipts.total})`,
            count: sql<number>`COUNT(*)`
        })
        .from(receipts)
        .where(gte(receipts.date, startDateStr))
        .groupBy(receipts.storeName)
        .orderBy(sql`SUM(${receipts.total}) DESC`);

        return c.json(result);
    } catch (error: any) {
        console.error('Error fetching store report:', error)
        return c.json({ error: error.message }, 500)
    }
})

// ============================================
// AI CHAT (with database context)
// ============================================

app.post('/api/chat', async (c) => {
    try {
        const { question } = await c.req.json()

        const recentReceipts = await db.select()
            .from(receipts)
            .orderBy(desc(receipts.createdAt))
            .limit(50);

        const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        
        const monthTotal = await db.select({ 
            total: sql<number>`COALESCE(SUM(${receipts.total}), 0)`
        }).from(receipts).where(gte(receipts.date, monthStart));

        const context = {
            totalReceipts: recentReceipts.length,
            monthlySpending: monthTotal[0]?.total || 0,
            recentTransactions: recentReceipts.slice(0, 10).map(r => ({
                store: r.storeName,
                date: r.date,
                total: r.total
            }))
        };

        const response = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                {
                    parts: [
                       { text: `Kamu adalah asisten keuangan pribadi. Berikut data keuangan user:
                       
Total struk tersimpan: ${context.totalReceipts}
Total pengeluaran bulan ini: Rp ${context.monthlySpending.toLocaleString('id-ID')}

Transaksi terbaru:
${context.recentTransactions.map(t => `- ${t.date}: ${t.store} - Rp ${t.total?.toLocaleString('id-ID')}`).join('\n')}

User bertanya: ${question}

Jawab dengan ramah dan informatif dalam Bahasa Indonesia.` }
                    ]
                }
            ]
        })

        return c.json({
            answer: response.text,
            context: context
        })
    } catch (error: any) {
        console.error('Error processing chat:', error)
        return c.json({ error: error.message }, 500)
    }
})

const port = 3000
console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port
})
