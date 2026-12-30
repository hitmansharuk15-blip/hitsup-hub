import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";

export const instant = false;

const BUCKET = "hitsup-uploads";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function ensureBucket() {
  const { data } = await supabase.storage.listBuckets();
  if (data?.some((b) => b.name === BUCKET)) return;

  await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: 50 * 1024 * 1024, // 50 MB (Free plan max)
  });
}

export async function GET(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  await ensureBucket();

  const { searchParams } = new URL(request.url);
  const fileName = searchParams.get("fileName") || "upload.mp3";
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}-${safeName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Could not create upload URL" },
      { status: 500 }
    );
  }

  const { data: urlData } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(storagePath);

  return NextResponse.json({
    signedUrl: data.signedUrl,
    storagePath,
    publicUrl: urlData.publicUrl,
  });
}