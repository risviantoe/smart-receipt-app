<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import { Line, Doughnut } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

const API_URL = "http://localhost:3000/api";

const dailyData = ref<any[]>([]);
const storeData = ref<any[]>([]);
const loading = ref(true);
const days = ref(30);

const loadReports = async () => {
  try {
    loading.value = true;
    const [dailyRes, storeRes] = await Promise.all([
      axios.get(`${API_URL}/reports/daily?days=${days.value}`),
      axios.get(`${API_URL}/reports/by-store?days=${days.value}`),
    ]);
    dailyData.value = dailyRes.data;
    storeData.value = storeRes.data;
  } catch (error) {
    console.error("Error loading reports:", error);
  } finally {
    loading.value = false;
  }
};

const lineChartData = computed(() => ({
  labels: dailyData.value.map((d) =>
    new Date(d.date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    }),
  ),
  datasets: [
    {
      label: "Pengeluaran Harian",
      data: dailyData.value.map((d) => d.total),
      borderColor: "rgb(34, 211, 238)",
      backgroundColor: "rgba(34, 211, 238, 0.1)",
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
    },
  ],
}));

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: any) => `Rp ${ctx.raw.toLocaleString("id-ID")}`,
      },
    },
  },
  scales: {
    x: {
      grid: { color: "rgba(255,255,255,0.05)" },
      ticks: { color: "rgba(255,255,255,0.5)" },
    },
    y: {
      grid: { color: "rgba(255,255,255,0.05)" },
      ticks: {
        color: "rgba(255,255,255,0.5)",
        callback: (val: any) => `Rp ${(val / 1000).toFixed(0)}k`,
      },
    },
  },
};

const doughnutData = computed(() => ({
  labels: storeData.value.map((s) => s.storeName || "Unknown"),
  datasets: [
    {
      data: storeData.value.map((s) => s.total),
      backgroundColor: [
        "rgba(34, 211, 238, 0.8)",
        "rgba(168, 85, 247, 0.8)",
        "rgba(236, 72, 153, 0.8)",
        "rgba(52, 211, 153, 0.8)",
        "rgba(251, 191, 36, 0.8)",
        "rgba(239, 68, 68, 0.8)",
      ],
      borderWidth: 0,
    },
  ],
}));

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom" as const,
      labels: { color: "rgba(255,255,255,0.7)", padding: 20 },
    },
    tooltip: {
      callbacks: {
        label: (ctx: any) =>
          `${ctx.label}: Rp ${ctx.raw.toLocaleString("id-ID")}`,
      },
    },
  },
};

const totalSpending = computed(() =>
  storeData.value.reduce((sum, s) => sum + s.total, 0),
);

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

onMounted(loadReports);
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-white">Laporan Keuangan</h1>

      <select
        v-model="days"
        @change="loadReports"
        class="bg-slate-800 border border-white/10 text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
      >
        <option :value="7">7 hari terakhir</option>
        <option :value="30">30 hari terakhir</option>
        <option :value="90">90 hari terakhir</option>
      </select>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-16">
      <div
        class="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"
      ></div>
    </div>

    <template v-else>
      <div
        class="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-white/10 rounded-2xl p-6"
      >
        <p class="text-slate-300">Total Pengeluaran {{ days }} Hari Terakhir</p>
        <p class="text-4xl font-bold text-white mt-2">
          {{ formatCurrency(totalSpending) }}
        </p>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <div
          class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
        >
          <h2 class="text-lg font-semibold text-white mb-4">
            Trend Pengeluaran Harian
          </h2>
          <div class="h-64">
            <Line
              v-if="dailyData.length > 0"
              :data="lineChartData"
              :options="lineChartOptions"
            />
            <div
              v-else
              class="h-full flex items-center justify-center text-slate-400"
            >
              Belum ada data
            </div>
          </div>
        </div>

        <div
          class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
        >
          <h2 class="text-lg font-semibold text-white mb-4">
            Pengeluaran per Toko
          </h2>
          <div class="h-64">
            <Doughnut
              v-if="storeData.length > 0"
              :data="doughnutData"
              :options="doughnutOptions"
            />
            <div
              v-else
              class="h-full flex items-center justify-center text-slate-400"
            >
              Belum ada data
            </div>
          </div>
        </div>
      </div>

      <div
        class="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
      >
        <h2 class="text-lg font-semibold text-white mb-4">Detail per Toko</h2>
        <div class="space-y-3">
          <div
            v-for="(store, index) in storeData"
            :key="index"
            class="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-3 h-3 rounded-full"
                :style="{
                  background:
                    doughnutData.datasets[0]?.backgroundColor[index % 6],
                }"
              ></div>
              <span class="text-white">{{ store.storeName || "Unknown" }}</span>
              <span class="text-slate-500 text-sm">({{ store.count }}x)</span>
            </div>
            <span class="text-cyan-400 font-semibold">{{
              formatCurrency(store.total)
            }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
