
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

    const body = await request.json();

    const { group_id, title, problem_description, solution_description } = body;

    // 檢查資料格式
    if (
      typeof group_id !== "string" ||
      typeof title !== "string" ||
      typeof problem_description !== "string" ||
      typeof solution_description !== "string"
    ) {
      return NextResponse.json(
        { error: "請完整填寫作品資料" },
        { status: 400 }
      );
    }

    const cleanTitle = title.trim();
    const cleanProblem = problem_description.trim();
    const cleanSolution = solution_description.trim();

    if (!cleanTitle || !cleanProblem || !cleanSolution) {
      return NextResponse.json(
        { error: "作品名稱、問題描述及解決方案皆為必填欄位" },
        { status: 400 }
      );
    }

    if (
      cleanTitle.length > 100 ||
      cleanProblem.length > 2000 ||
      cleanSolution.length > 2000
    ) {
      return NextResponse.json(
        { error: "填寫內容超過字數限制" },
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

    // 確認選擇的組別存在
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("id")
      .eq("id", group_id)
      .maybeSingle();

    if (groupError) {
      return NextResponse.json(
        { error: `組別查詢失敗：${groupError.message}` },
        { status: 500 }
      );
    }

    if (!group) {
      return NextResponse.json(
        { error: "找不到這個組別，請重新選擇" },
        { status: 400 }
      );
    }

    // 儲存作品；同一組再次提交時更新原有作品
    const { data: work, error: workError } = await supabase
      .from("works")
      .upsert(
        {
          group_id,
          title: cleanTitle,
          problem_description: cleanProblem,
          solution_description: cleanSolution,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "group_id" }
      )
      .select("id, group_id, title, problem_description, solution_description")
      .single();

    if (workError) {
      return NextResponse.json(
        { error: `作品儲存失敗：${workError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "作品儲存成功！",
      work,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
