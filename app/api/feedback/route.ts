
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "伺服器資料庫設定不完整" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const body = await request.json();

    const work_id = body.work_id;
    const strength = body.strength?.trim();
    const improvement = body.improvement?.trim();
    const alternative = body.alternative?.trim();

    if (
      typeof work_id !== "string" ||
      typeof strength !== "string" ||
      typeof improvement !== "string" ||
      typeof alternative !== "string"
    ) {
      return NextResponse.json(
        { error: "回饋資料格式不正確" },
        { status: 400 }
      );
    }

    if (
      !strength ||
      !improvement ||
      !alternative ||
      strength.length > 1000 ||
      improvement.length > 1000 ||
      alternative.length > 1000
    ) {
      return NextResponse.json(
        { error: "請填寫完整回饋，每個欄位最多 1000 字" },
        { status: 400 }
      );
    }

    const { data: work, error: workError } = await supabase
      .from("works")
      .select("id, is_published, is_feedback_open")
      .eq("id", work_id)
      .maybeSingle();

    if (workError) {
      return NextResponse.json(
        { error: `無法確認作品狀態：${workError.message}` },
        { status: 500 }
      );
    }

    if (!work) {
      return NextResponse.json(
        { error: "找不到這件作品" },
        { status: 404 }
      );
    }

    if (!work.is_published || !work.is_feedback_open) {
      return NextResponse.json(
        { error: "目前尚未開放這件作品的回饋" },
        { status: 403 }
      );
    }

    const { error: insertError } = await supabase
      .from("feedback")
      .insert({
        work_id,
        strength,
        improvement,
        alternative,
      });

    if (insertError) {
      return NextResponse.json(
        { error: `資料庫錯誤：${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "回饋提交成功" },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "未知錯誤";

    return NextResponse.json(
      { error: `伺服器發生錯誤：${message}` },
      { status: 500 }
    );
  }
}
