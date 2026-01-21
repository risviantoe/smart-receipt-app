import { pgTable, serial, text, real, integer, timestamp } from 'drizzle-orm/pg-core';

export const receipts = pgTable('receipts', {
  id: serial('id').primaryKey(),
  storeName: text('store_name'),
  date: text('date'),
  total: real('total'),
  imageUrl: text('image_url'),
  rawData: text('raw_data'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const items = pgTable('items', {
  id: serial('id').primaryKey(),
  receiptId: integer('receipt_id').references(() => receipts.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  price: real('price').notNull(),
  quantity: real('quantity').default(1),
  subtotal: real('subtotal'),
});

export type Receipt = typeof receipts.$inferSelect;
export type NewReceipt = typeof receipts.$inferInsert;
export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
