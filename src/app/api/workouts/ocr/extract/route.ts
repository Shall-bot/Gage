import { getUserId, unauthorized } from "@/lib/auth/session";
import { extractFromScreenshot, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/ingestion/screenshot";

/** multipart/form-data, field "image". */
export async function POST(request: Request) {
  if (!(await getUserId())) return unauthorized();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "OCR belum dikonfigurasi" }, { status: 503 });

  const image = (await request.formData().catch(() => null))?.get("image");
  if (!(image instanceof File) || !IMAGE_TYPES.includes(image.type) || image.size > MAX_IMAGE_BYTES) {
    return Response.json({ error: "Kirim gambar JPEG, PNG, atau WebP maksimal 4 MB" }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await image.arrayBuffer());
    return Response.json(await extractFromScreenshot(bytes, image.type, apiKey));
  } catch (e) {
    console.error("OCR gagal", e);
    return Response.json({ error: "Gambar gagal dibaca, isi manual" }, { status: 502 });
  }
}
