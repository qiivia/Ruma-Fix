export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString("id-ID");
  return amount < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatDistance(km: number): string {
  return `${km.toFixed(1).replace(".", ",")} km`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

export function formatRelativeTime(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffMs = Date.now() - date.getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60_000));
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  if (days < 7) return `${days} hari lalu`;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function generateBookingCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RR-${y}${m}${d}-${rand}`;
}

const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Menunggu Pembayaran",
  PAID_WAITING_CONFIRM: "Menunggu Konfirmasi Mitra",
  SCHEDULED: "Terjadwal",
  ON_THE_WAY: "Teknisi Menuju Lokasi",
  IN_PROGRESS: "Sedang Dikerjakan",
  INSPECTION: "Pengecekan Hasil",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
  DISPUTED: "Dalam Peninjauan",
};

export function formatBookingStatus(status: string | null | undefined): string {
  if (!status) return "-";
  return BOOKING_STATUS_LABELS[status] || status.replace(/_/g, " ");
}

const ESCROW_STATUS_LABELS: Record<string, string> = {
  AWAITING_PAYMENT: "Menunggu Pembayaran",
  HELD_IN_ESCROW: "Dana Dilindungi (Escrow)",
  RELEASED: "Dana Diteruskan ke Mitra",
  REFUNDED: "Dana Dikembalikan",
  COD_PENDING: "Bayar di Tempat (COD)",
  COD_SETTLED: "Lunas (Tunai di Tempat)",
};

export function formatEscrowStatus(status: string | null | undefined): string {
  if (!status) return "-";
  return ESCROW_STATUS_LABELS[status] || status.replace(/_/g, " ");
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  QRIS: "QRIS",
  VA_BCA: "Virtual Account BCA",
  EWALLET: "E-Wallet",
  CASH: "Tunai di Tempat (COD)",
};

export function formatPaymentMethod(method: string | null | undefined): string {
  if (!method) return "-";
  return PAYMENT_METHOD_LABELS[method] || method;
}

const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "Aktif",
  IN_PROGRESS: "Sedang Ditangani",
  RESOLVED: "Selesai",
  CLOSED: "Ditutup",
};

export function formatTicketStatus(status: string | null | undefined): string {
  if (!status) return "-";
  return TICKET_STATUS_LABELS[status] || status;
}

const DWELLING_LABELS: Record<string, string> = {
  RUMAH: "Rumah",
  KOS: "Kos",
  APARTEMEN: "Apartemen",
  RUKO: "Ruko",
};

export function formatDwellingType(dwelling: string | null | undefined): string {
  if (!dwelling) return "Rumah";
  return DWELLING_LABELS[dwelling] || dwelling;
}
