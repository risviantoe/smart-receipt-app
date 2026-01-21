<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

const summary = ref({
  today: { total: 0, count: 0 },
  week: { total: 0, count: 0 },
  month: { total: 0, count: 0 },
});
const recentReceipts = ref<any[]>([]);
const loading = ref(true);
const fileInput = ref<File | null>(null);
const previewImage = ref<string | null>(null);
const uploading = ref(false);
const isDragging = ref(false);

const loadData = async () => {
  try {
    loading.value = true;
    const [summaryRes, receiptsRes] = await Promise.all([
      axios.get(`${API_URL}/reports/summary`),
      axios.get(`${API_URL}/receipts?limit=5`),
    ]);
    summary.value = summaryRes.data;
    recentReceipts.value = receiptsRes.data;
  } catch (error) {
    console.error("Error loading data:", error);
  } finally {
    loading.value = false;
  }
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    fileInput.value = file;
    previewImage.value = URL.createObjectURL(file);
  }
};

const handleDragOver = (e: DragEvent) => {
  e.preventDefault();
  isDragging.value = true;
};

const handleDragLeave = () => {
  isDragging.value = false;
};

const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file && file.type.startsWith("image/")) {
    fileInput.value = file;
    previewImage.value = URL.createObjectURL(file);
  }
};

const analyzeReceipt = async () => {
  if (!fileInput.value) return;

  uploading.value = true;
  const formData = new FormData();
  formData.append("image", fileInput.value);

  try {
    await axios.post(`${API_URL}/analyze`, formData);
    fileInput.value = null;
    previewImage.value = null;
    await loadData();
  } catch (error: any) {
    alert("Gagal memproses: " + error.message);
  } finally {
    uploading.value = false;
  }
};

const resetUpload = () => {
  fileInput.value = null;
  previewImage.value = null;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

onMounted(loadData);
</script>

<template>
  <div class="space-y-6">
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Today -->
      <div
        class="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-cyan-100 text-sm">Hari Ini</p>
            <p class="text-2xl font-bold mt-1">
              {{ formatCurrency(summary.today.total) }}
            </p>
            <p class="text-cyan-200 text-xs mt-1">
              {{ summary.today.count }} transaksi
            </p>
          </div>
          <div
            class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      <!-- This Week -->
      <div
        class="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-purple-100 text-sm">Minggu Ini</p>
            <p class="text-2xl font-bold mt-1">
              {{ formatCurrency(summary.week.total) }}
            </p>
            <p class="text-purple-200 text-xs mt-1">
              {{ summary.week.count }} transaksi
            </p>
          </div>
          <div
            class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      <!-- This Month -->
      <div
        class="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-emerald-100 text-sm">Bulan Ini</p>
            <p class="text-2xl font-bold mt-1">
              {{ formatCurrency(summary.month.total) }}
            </p>
            <p class="text-emerald-200 text-xs mt-1">
              {{ summary.month.count }} transaksi
            </p>
          </div>
          <div
            class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              ></path>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <!-- Upload Card -->
      <div
        class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
      >
        <h2
          class="text-lg font-semibold text-white mb-4 flex items-center gap-2"
        >
          <svg
            class="w-5 h-5 text-cyan-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            ></path>
          </svg>
          Tambah Struk Baru
        </h2>

        <div
          @dragover="handleDragOver"
          @dragleave="handleDragLeave"
          @drop="handleDrop"
          :class="[
            'relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer',
            isDragging
              ? 'border-cyan-400 bg-cyan-500/10'
              : 'border-white/20 hover:border-purple-400',
          ]"
        >
          <input
            type="file"
            @change="handleFileUpload"
            accept="image/*"
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div v-if="!previewImage" class="space-y-2">
            <div
              class="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center"
            >
              <svg
                class="w-6 h-6 text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                ></path>
              </svg>
            </div>
            <p class="text-white text-sm">
              Drop gambar struk atau klik untuk upload
            </p>
          </div>

          <div v-else class="relative">
            <img
              :src="previewImage"
              alt="Preview"
              class="max-h-32 mx-auto rounded-lg"
            />
            <button
              @click.stop="resetUpload"
              class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        <button
          @click="analyzeReceipt"
          :disabled="uploading || !fileInput"
          :class="[
            'w-full mt-4 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2',
            uploading || !fileInput
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:from-cyan-400 hover:to-purple-500',
          ]"
        >
          <svg
            v-if="uploading"
            class="w-4 h-4 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            ></path>
          </svg>
          {{ uploading ? "Memproses..." : "Scan & Simpan" }}
        </button>
      </div>

      <!-- Recent Receipts -->
      <div
        class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
      >
        <h2
          class="text-lg font-semibold text-white mb-4 flex items-center gap-2"
        >
          <svg
            class="w-5 h-5 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            ></path>
          </svg>
          Transaksi Terakhir
        </h2>

        <div v-if="loading" class="flex items-center justify-center py-8">
          <div
            class="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"
          ></div>
        </div>

        <div v-else-if="recentReceipts.length === 0" class="text-center py-8">
          <p class="text-slate-400">Belum ada transaksi</p>
          <p class="text-slate-500 text-sm mt-1">
            Upload struk untuk mulai tracking
          </p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="receipt in recentReceipts"
            :key="receipt.id"
            class="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <div>
              <p class="text-white font-medium text-sm">
                {{ receipt.storeName || "Unknown Store" }}
              </p>
              <p class="text-slate-400 text-xs">
                {{ formatDate(receipt.date) }}
              </p>
            </div>
            <p class="text-cyan-400 font-semibold">
              {{ formatCurrency(receipt.total) }}
            </p>
          </div>

          <router-link
            to="/receipts"
            class="block text-center text-purple-400 hover:text-purple-300 text-sm mt-4"
          >
            Lihat semua →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
