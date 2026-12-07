
import { createClient } from "@supabase/supabase-js";
import { compare } from "bcryptjs";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

    const body = await request.json();
    const groupNumber = Number(body.group_number);
    const code =
      typeof body.code === "string" ? body.code.trim() : "";

    if (
      !Number.isInteger(groupNumber) ||
      groupNumber < 1 ||
      groupNumber > 4 ||
      !code ||
      code.length > 100
    ) {
      return NextResponse.json(
        { error: "請輸入正確的小組及代碼" },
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

    // 1. 找出指定小組及其代碼雜湊
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("id, group_number, feedback_code_hash")
      .eq("group_number", groupNumber)
      .maybeSingle();

    if (groupError || !group) {
      return NextResponse.json(
        { error: "找不到這個小組" },
        { status: 404 }
      );
    }

    if (!group.feedback_code_hash) {
      return NextResponse.json(
        { error: "這個小組尚未設定查詢代碼" },
        { status: 403 }
      );
    }

    // 2. 驗證學生輸入的代碼
    const isValid = await compare(
      code,
      group.feedback_code_hash
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "小組代碼錯誤，請重新輸入" },
        { status: 401 }
      );
    }

    // 3. 找出這個小組的作品
    const { data: works, error: worksError } = await supabase
      .from("works")
      .select("id, title")
      .eq("group_id", group.id);

    if (worksError) {
      return NextResponse.json(
        { error: "作品資料讀取失敗" },
        { status: 500 }
      );
    }

    const workIds = (works ?? []).map((work) => work.id);

    // 4. 讀取這個小組收到的匿名回饋
    let feedbackList: {
      id: string;
      work_id: string;
      strength: string;
      improvement: string;
      alternative: string;
      created_at: string;
    }[] = [];

    if (workIds.length > 0) {
      const { data, error: feedbackError } = await supabase
        .from("feedback")
        .select(
          "id, work_id, strength, improvement, alternative, created_at"
        )
        .in("work_id", workIds)
        .order("created_at", { ascending: false });

      if (feedbackError) {
        return NextResponse.json(
          { error: "回饋資料讀取失敗" },
          { status: 500 }
        );
      }

      feedbackList = data ?? [];
    }

    // 5. 回傳回饋，不提供代碼雜湊
    return NextResponse.json({
      success: true,
      group_number: group.group_number,
      feedback: feedbackList.map((item) => ({
        ...item,
        title:
          works?.find((work) => work.id === item.work_id)?.title ??
          "未知作品",
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
