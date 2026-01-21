<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const navItems = [
  { path: "/", name: "Dashboard", icon: "home" },
  { path: "/receipts", name: "Riwayat", icon: "receipt" },
  { path: "/reports", name: "Laporan", icon: "chart" },
  { path: "/chat", name: "AI Chat", icon: "chat" },
];

const isActive = (path: string) => route.path === path;
</script>

<template>
  <div
    class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"
  >
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div
        class="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"
      ></div>
      <div
        class="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"
      ></div>
      <div
        class="absolute top-1/2 left-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"
      ></div>
    </div>

    <div class="relative z-10 flex flex-col min-h-screen">
      <header class="border-b border-white/10 backdrop-blur-xl bg-slate-900/50">
        <div class="container mx-auto px-4 py-4 max-w-6xl">
          <div class="flex items-center justify-between">
            <router-link to="/" class="flex items-center gap-3">
              <div
                class="p-2 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-xl"
              >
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  ></path>
                </svg>
              </div>
              <span
                class="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent"
              >
                Smart Receipt
              </span>
            </router-link>

            <nav class="hidden md:flex items-center gap-1">
              <router-link
                v-for="item in navItems"
                :key="item.path"
                :to="item.path"
                :class="[
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  isActive(item.path)
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5',
                ]"
              >
                {{ item.name }}
              </router-link>
            </nav>
          </div>
        </div>
      </header>

      <main class="flex-1 container mx-auto px-4 py-6 max-w-6xl">
        <router-view />
      </main>

      <nav
        class="md:hidden fixed bottom-0 left-0 right-0 border-t border-white/10 backdrop-blur-xl bg-slate-900/90 z-50"
      >
        <div class="grid grid-cols-4 gap-1 p-2">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'flex flex-col items-center py-2 px-1 rounded-xl transition-all',
              isActive(item.path)
                ? 'bg-white/10 text-cyan-400'
                : 'text-slate-500',
            ]"
          >
            <svg
              v-if="item.icon === 'home'"
              class="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              ></path>
            </svg>
            <svg
              v-else-if="item.icon === 'receipt'"
              class="w-5 h-5"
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
            <svg
              v-else-if="item.icon === 'chart'"
              class="w-5 h-5"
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
            <svg
              v-else-if="item.icon === 'chat'"
              class="w-5 h-5"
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
            <span class="text-xs mt-1">{{ item.name }}</span>
          </router-link>
        </div>
      </nav>

      <footer
        class="hidden md:block text-center py-6 text-slate-500 text-sm border-t border-white/5"
      >
        <p>Powered by Gemini AI • Built with Vue.js & Hono</p>
      </footer>
    </div>
  </div>
</template>

<style>
@keyframes blob {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(20px, -30px) scale(1.1);
  }
  50% {
    transform: translate(-20px, 20px) scale(0.9);
  }
  75% {
    transform: translate(30px, 10px) scale(1.05);
  }
}

.animate-blob {
  animation: blob 8s infinite ease-in-out;
}

.animation-delay-2000 {
  animation-delay: 2s;
}

.animation-delay-4000 {
  animation-delay: 4s;
}

/* Add padding bottom for mobile nav */
@media (max-width: 768px) {
  main {
    padding-bottom: 5rem;
  }
}
</style>
