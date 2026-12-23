import { NextResponse } from "next/server";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    await requireAuth();
    const formData = await req.formData();
    const file = formData.get("file");
    const prefix = String(formData.get("prefix") || "evidence");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Pilih file gambar terlebih dahulu." },
        { status: 400 }
      );
    }

    const url = await saveUploadedFile(file, prefix);
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah gambar." },
      { status: 400 }
    );
  }
}
