<script setup lang="ts">
import { ref } from "vue";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

const chatInput = ref("");
const chatHistory = ref<{ sender: string; text: string }[]>([]);
const loading = ref(false);
const context = ref<any>(null);

const quickQuestions = [
  { icon: "💰", text: "Berapa total pengeluaran bulan ini?" },
  { icon: "🏪", text: "Di mana aku paling sering belanja?" },
  { icon: "📊", text: "Bandingkan pengeluaran minggu ini vs minggu lalu" },
  {
    icon: "📈",
    text: "Apakah pengeluaran bulan ini lebih besar dari bulan lalu?",
  },
  { icon: "🛒", text: "Apa transaksi terbesar bulan ini?" },
];

const sendChat = async (question?: string) => {
  const q = question || chatInput.value;
  if (!q.trim()) return;

  chatHistory.value.push({ sender: "user", text: q });
  chatInput.value = "";
  loading.value = true;

  try {
    const res = await axios.post(`${API_URL}/chat`, { question: q });
    chatHistory.value.push({ sender: "ai", text: res.data.answer });
    context.value = res.data.context;
  } catch (error) {
    chatHistory.value.push({
      sender: "ai",
      text: "Maaf, terjadi error saat memproses pertanyaan.",
    });
  } finally {
    loading.value = false;
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};
</script>

<template>
  <div class="h-[calc(100vh-12rem)] flex flex-col">
    <div class="flex items-center gap-3 mb-6">
      <div class="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
        <svg
          class="w-6 h-6 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          ></path>
        </svg>
      </div>
      <div>
        <h1 class="text-2xl font-bold text-white">AI Assistant</h1>
        <p class="text-slate-400 text-sm">Tanya apa saja tentang keuanganmu</p>
      </div>
    </div>

    <!-- Context Info -->
    <div v-if="context" class="mb-4 grid grid-cols-2 gap-3">
      <div class="bg-slate-800/50 rounded-xl p-3 border border-white/5">
        <p class="text-slate-400 text-xs">Total Struk</p>
        <p class="text-white font-semibold">{{ context.totalReceipts }}</p>
      </div>
      <div class="bg-slate-800/50 rounded-xl p-3 border border-white/5">
        <p class="text-slate-400 text-xs">Pengeluaran Bulan Ini</p>
        <p class="text-cyan-400 font-semibold">
          {{ formatCurrency(context.monthlySpending) }}
        </p>
      </div>
    </div>

    <!-- Chat Area -->
    <div
      class="flex-1 backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col min-h-0"
    >
      <!-- Messages -->
      <div class="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        <!-- Empty State -->
        <div
          v-if="chatHistory.length === 0"
          class="h-full flex flex-col items-center justify-center"
        >
          <div
            class="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-4"
          >
            <svg
              class="w-8 h-8 text-purple-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              ></path>
            </svg>
          </div>
          <p class="text-white font-medium mb-2">
            Hai! Saya asisten keuangan Anda
          </p>
          <p class="text-slate-400 text-sm text-center mb-6">
            Tanyakan apa saja tentang pengeluaran dan keuanganmu
          </p>

          <div class="flex flex-wrap gap-2 justify-center max-w-md">
            <button
              v-for="q in quickQuestions"
              :key="q.text"
              @click="sendChat(q.text)"
              class="px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-full text-sm text-slate-300 transition-colors flex items-center gap-2"
            >
              <span>{{ q.icon }}</span>
              <span class="text-xs">{{ q.text }}</span>
            </button>
          </div>
        </div>

        <!-- Chat Messages -->
        <div
          v-for="(msg, index) in chatHistory"
          :key="index"
          :class="[
            'flex',
            msg.sender === 'user' ? 'justify-end' : 'justify-start',
          ]"
        >
          <div
            :class="[
              'max-w-[80%] px-4 py-3 rounded-2xl',
              msg.sender === 'user'
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-br-md'
                : 'bg-slate-700/50 text-slate-200 rounded-bl-md border border-slate-600/50',
            ]"
          >
            <p class="text-sm whitespace-pre-wrap">{{ msg.text }}</p>
          </div>
        </div>

        <!-- Typing indicator -->
        <div v-if="loading" class="flex justify-start">
          <div
            class="bg-slate-700/50 rounded-2xl rounded-bl-md px-4 py-3 border border-slate-600/50"
          >
            <div class="flex gap-1">
              <div
                class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
              ></div>
              <div
                class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style="animation-delay: 0.1s"
              ></div>
              <div
                class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style="animation-delay: 0.2s"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="flex gap-3 pt-4 border-t border-white/10">
        <input
          v-model="chatInput"
          @keyup.enter="sendChat()"
          placeholder="Tanya tentang keuanganmu..."
          :disabled="loading"
          class="flex-1 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all disabled:opacity-50"
        />
        <button
          @click="sendChat()"
          :disabled="!chatInput.trim() || loading"
          :class="[
            'px-5 py-3 rounded-xl font-medium transition-all flex items-center gap-2',
            chatInput.trim() && !loading
              ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-400 hover:to-pink-500'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed',
          ]"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            ></path>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
