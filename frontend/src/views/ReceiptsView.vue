<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

const receipts = ref<any[]>([]);
const loading = ref(true);
const selectedReceipt = ref<any>(null);
const showModal = ref(false);

const loadReceipts = async () => {
  try {
    loading.value = true;
    const res = await axios.get(`${API_URL}/receipts`);
    receipts.value = res.data;
  } catch (error) {
    console.error("Error loading receipts:", error);
  } finally {
    loading.value = false;
  }
};

const viewReceipt = async (id: number) => {
  try {
    const res = await axios.get(`${API_URL}/receipts/${id}`);
    selectedReceipt.value = res.data;
    showModal.value = true;
  } catch (error) {
    console.error("Error loading receipt:", error);
  }
};

const deleteReceipt = async (id: number) => {
  if (!confirm("Hapus struk ini?")) return;

  try {
    await axios.delete(`${API_URL}/receipts/${id}`);
    await loadReceipts();
    showModal.value = false;
  } catch (error) {
    console.error("Error deleting receipt:", error);
  }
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
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

onMounted(loadReceipts);
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-white">Riwayat Struk</h1>
      <router-link
        to="/"
        class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl text-sm hover:from-cyan-400 hover:to-purple-500 transition-all"
      >
        + Tambah Baru
      </router-link>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-16">
      <div
        class="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"
      ></div>
    </div>

    <div
      v-else-if="receipts.length === 0"
      class="text-center py-16 backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl"
    >
      <div
        class="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center mb-4"
      >
        <svg
          class="w-8 h-8 text-slate-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          ></path>
        </svg>
      </div>
      <p class="text-slate-400">Belum ada struk tersimpan</p>
      <router-link
        to="/"
        class="inline-block mt-4 px-6 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-400 transition-colors"
      >
        Upload Struk Pertama
      </router-link>
    </div>

    <div v-else class="grid gap-4">
      <div
        v-for="receipt in receipts"
        :key="receipt.id"
        @click="viewReceipt(receipt.id)"
        class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all group"
      >
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center"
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
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  ></path>
                </svg>
              </div>
              <div>
                <p class="text-white font-medium">
                  {{ receipt.storeName || "Unknown Store" }}
                </p>
                <p class="text-slate-400 text-sm">
                  {{ formatDate(receipt.date) }}
                </p>
              </div>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xl font-bold text-cyan-400">
              {{ formatCurrency(receipt.total) }}
            </p>
            <p class="text-slate-500 text-xs">Klik untuk detail</p>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="showModal = false"
        ></div>

        <div
          class="relative bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-auto"
        >
          <button
            @click="showModal = false"
            class="absolute top-4 right-4 text-slate-400 hover:text-white"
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
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>

          <h2 class="text-xl font-bold text-white mb-4">
            {{ selectedReceipt?.storeName }}
          </h2>
          <p class="text-slate-400 text-sm mb-4">
            {{ formatDate(selectedReceipt?.date) }}
          </p>

          <div class="space-y-2 mb-4">
            <div
              v-for="item in selectedReceipt?.items"
              :key="item.id"
              class="flex justify-between items-center py-2 border-b border-white/5"
            >
              <div>
                <p class="text-white text-sm">{{ item.name }}</p>
                <p class="text-slate-500 text-xs">
                  {{ item.quantity }}x @ {{ formatCurrency(item.price) }}
                </p>
              </div>
              <p class="text-cyan-400 font-medium">
                {{ formatCurrency(item.subtotal) }}
              </p>
            </div>
          </div>

          <div
            class="flex justify-between items-center pt-4 border-t border-white/10"
          >
            <span class="text-white font-semibold">Total</span>
            <span class="text-2xl font-bold text-cyan-400">{{
              formatCurrency(selectedReceipt?.total)
            }}</span>
          </div>

          <button
            @click="deleteReceipt(selectedReceipt?.id)"
            class="w-full mt-6 py-3 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors"
          >
            Hapus Struk
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
