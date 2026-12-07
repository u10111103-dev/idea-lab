import { createClient } from "@supabase/supabase-js";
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

    const filePath =
      typeof body.file_path === "string" ? body.file_path : "";

    if (!groupId || !filePath || !filePath.startsWith(`${groupId}/`)) {
      return NextResponse.json(
        { error: "作品或檔案資料不正確" },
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

    if (workError || !work) {
      return NextResponse.json(
        { error: "找不到這個小組的作品資料" },
        { status: 400 }
      );
    }

    const fileName = filePath.split("/")[1];

    const { data: files, error: listError } = await supabase.storage
      .from("idea-lab-videos")
      .list(groupId, { search: fileName });

    if (
      listError ||
      !files?.some((file) => file.name === fileName)
    ) {
      return NextResponse.json(
        { error: "找不到已上傳的媒體檔案，請重新上傳" },
        { status: 400 }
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
        { error: "媒體已上傳，但作品資料更新失敗" },
        { status: 500 }
      );
    }

    if (work.video_path && work.video_path !== filePath) {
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