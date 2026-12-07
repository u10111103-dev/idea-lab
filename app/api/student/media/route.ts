
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "伺服器設定不完整" },
        { status: 500 }
      );
    }

    const body = await request.json();

    const groupId =
      typeof body.group_id === "string" ? body.group_id : "";
    const fileType =
      typeof body.file_type === "string" ? body.file_type : "";
    const fileSize = Number(body.file_size);

    const allowedTypes = ["video/mp4", "image/gif"];

    if (!groupId || !allowedTypes.includes(fileType)) {
      return NextResponse.json(
        { error: "請選擇正確的小組及檔案格式" },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(fileSize) ||
      fileSize <= 0 ||
      fileSize > 50 * 1024 * 1024
    ) {
      return NextResponse.json(
        { error: "檔案大小不可超過 50 MB" },
        { status: 400 }
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: work, error: workError } = await supabase
      .from("works")
      .select("id")
      .eq("group_id", groupId)
      .maybeSingle();

    if (workError || !work) {
      return NextResponse.json(
        { error: "找不到這個小組的作品，請先儲存作品資料" },
        { status: 400 }
      );
    }

    const extension = fileType === "video/mp4" ? "mp4" : "gif";
    const filePath = `${groupId}/${randomUUID()}.${extension}`;

    const { data, error: signedError } = await supabase.storage
      .from("idea-lab-videos")
      .createSignedUploadUrl(filePath);

    if (signedError || !data) {
      return NextResponse.json(
        { error: "無法建立安全上傳連結，請稍後再試" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      path: data.path,
      token: data.token,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
