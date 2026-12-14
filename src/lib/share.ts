import type { Announcement } from "@/types/database";

/**
 * WhatsApp tidak menyediakan API untuk memposting ke grup (Cloud API hanya
 * pesan 1:1 / template). Jadi jalur aman: buka WhatsApp dengan teks siap kirim,
 * pengurus tinggal memilih grup kelas lalu menekan Send.
 */
export function waShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function announcementMessage(
  ann: Pick<Announcement, "title" | "content" | "priority">,
  options: { siteUrl: string; semesterName?: string | null }
) {
  const header = ann.priority === "urgent" ? "PENGUMUMAN PENTING" : "Pengumuman kelas";
  const lines = [
    `*${header}${options.semesterName ? ` — ${options.semesterName}` : ""}*`,
    "",
    `*${ann.title}*`,
    ann.content,
    "",
    `Buka portal kelas: ${options.siteUrl}`,
  ];
  return lines.join("\n");
}
