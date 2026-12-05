
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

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

    const formData = await request.formData();

    const groupId = formData.get("group_id");
    const file = formData.get("file");

    if (typeof groupId !== "string" || !(file instanceof File)) {
      return NextResponse.json(
        { error: "請選擇組別並上傳檔案" },
        { status: 400 }
      );
    }

    const allowedTypes = ["video/mp4", "image/gif"];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "目前只接受 MP4 或 GIF 格式" },
        { status: 400 }
      );
    }

    if (file.size > 50 * 1024 * 1024) {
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
      .select("id, video_path")
      .eq("group_id", groupId)
      .maybeSingle();

    if (workError) {
      return NextResponse.json(
        { error: `作品查詢失敗：${workError.message}` },
        { status: 500 }
      );
    }

    if (!work) {
      return NextResponse.json(
        { error: "請先儲存作品資料，再上傳媒體檔案" },
        { status: 400 }
      );
    }

    const extension = file.type === "video/mp4" ? "mp4" : "gif";
    const filePath = `${groupId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("idea-lab-videos")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `檔案上傳失敗：${uploadError.message}` },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabase
      .from("works")
      .update({
        video_path: filePath,
        updated_at: new Date().toISOString(),
      })
      .eq("id", work.id);

    if (updateError) {
      await supabase.storage
        .from("idea-lab-videos")
        .remove([filePath]);

      return NextResponse.json(
        { error: `作品資料更新失敗：${updateError.message}` },
        { status: 500 }
      );
    }

    if (work.video_path) {
      await supabase.storage
        .from("idea-lab-videos")
        .remove([work.video_path]);
    }

    return NextResponse.json({
      success: true,
      message: "媒體檔案上傳成功！",
      video_path: filePath,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
