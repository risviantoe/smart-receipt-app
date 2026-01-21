# 🧾 Smart Receipt

Aplikasi pencatatan keuangan pintar dengan teknologi AI. Upload struk belanja, dan AI akan mengekstrak data secara otomatis serta menyimpannya untuk pelacakan keuangan.

![Smart Receipt Demo](https://via.placeholder.com/800x400?text=Smart+Receipt+App)

## ✨ Fitur

- 📸 **Scan Struk Otomatis** - Upload foto struk, AI membaca dan ekstrak data
- 💾 **Database Tracking** - Semua transaksi tersimpan dengan aman
- 📊 **Laporan Keuangan** - Lihat pengeluaran harian, mingguan, bulanan
- 🏪 **Analisis per Toko** - Breakdown pengeluaran per merchant
- 🤖 **AI Chat Assistant** - Tanya apa saja tentang keuanganmu

## 🛠️ Tech Stack

| Layer    | Technology                      |
| -------- | ------------------------------- |
| Frontend | Vue 3, TypeScript, Tailwind CSS |
| Backend  | Hono, Node.js                   |
| Database | PostgreSQL, Drizzle ORM         |
| AI       | Google Gemini 2.5 Flash         |

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL (via Laragon/Docker/etc)
- Bun (optional, can use npm)
- Google Gemini API Key

## 🚀 Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/smart-receipt.git
cd smart-receipt
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
bun install
# atau
npm install

# Copy environment file
cp .env.example .env

# Edit .env dan isi dengan API key dan database URL
# GEMINI_API_KEY=your_gemini_api_key
# DATABASE_URL=postgresql://postgres:@localhost:5432/smart_receipt

# Buat database
psql -U postgres -c "CREATE DATABASE smart_receipt;"

# Push schema ke database
bun run db:push

# Jalankan server
bun run dev
```

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

### 4. Buka Aplikasi

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 📁 Project Structure

```
smart-receipt/
├── backend/
│   ├── app.ts           # Main server file
│   ├── db/
│   │   ├── index.ts     # Database connection
│   │   └── schema.ts    # Drizzle schema
│   ├── drizzle.config.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── views/       # Page components
│   │   ├── router/      # Vue Router config
│   │   ├── App.vue      # Main layout
│   │   └── main.ts
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

| Endpoint                | Method | Description               |
| ----------------------- | ------ | ------------------------- |
| `/api/analyze`          | POST   | Upload & scan struk       |
| `/api/receipts`         | GET    | List semua struk          |
| `/api/receipts/:id`     | GET    | Detail struk              |
| `/api/receipts/:id`     | DELETE | Hapus struk               |
| `/api/reports/summary`  | GET    | Summary hari/minggu/bulan |
| `/api/reports/daily`    | GET    | Pengeluaran harian        |
| `/api/reports/by-store` | GET    | Pengeluaran per toko      |
| `/api/chat`             | POST   | AI chat assistant         |

## 🔑 Environment Variables

```env
# Backend (.env)
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=postgresql://postgres:@localhost:5432/smart_receipt
```

## 📝 License

MIT License

## 🙏 Acknowledgments

- [Google Gemini AI](https://ai.google.dev/)
- [Hono](https://hono.dev/)
- [Vue.js](https://vuejs.org/)
- [Drizzle ORM](https://orm.drizzle.team/)
