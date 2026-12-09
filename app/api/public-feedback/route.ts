
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Supabase 環境變數設定不完整");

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

    // 1. 讀取已公開且開放回饋的作品
    const { data: works, error: worksError } = await supabase
      .from("works")
      .select("id, title, group_id")
      .eq("is_published", true)
      .eq("is_feedback_open", true);

    if (worksError) {
      console.error("作品資料讀取失敗，Supabase 錯誤：", worksError);

      return NextResponse.json(
        { error: "作品資料讀取失敗" },
        { status: 500 }
      );
    }

    const workIds = (works ?? []).map((work) => work.id);

    // 2. 讀取匿名回饋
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
        .order("created_at", { ascending: true });

      if (feedbackError) {
        console.error("回饋資料讀取失敗，Supabase 錯誤：", feedbackError);

        return NextResponse.json(
          { error: "回饋資料讀取失敗" },
          { status: 500 }
        );
      }

      feedbackList = data ?? [];
    }

    // 3. 取得小組編號
    const groupIds = [
      ...new Set((works ?? []).map((work) => work.group_id)),
    ];

    let groups: {
      id: string;
      group_number: number;
    }[] = [];

    if (groupIds.length > 0) {
      const { data, error: groupsError } = await supabase
        .from("groups")
        .select("id, group_number")
        .in("id", groupIds);

      if (groupsError) {
        console.error("小組資料讀取失敗，Supabase 錯誤：", groupsError);

        return NextResponse.json(
          { error: "小組資料讀取失敗" },
          { status: 500 }
        );
      }

      groups = data ?? [];
    }

    const groupMap = new Map(
      groups.map((group) => [group.id, group.group_number])
    );

    // 4. 整理匿名回饋資料
    const result = (works ?? [])
      .map((work) => {
        const workFeedback = feedbackList.filter(
          (item) => item.work_id === work.id
        );

        return {
          work_id: work.id,
          title: work.title,
          group_number: groupMap.get(work.group_id) ?? null,
          feedback_count: workFeedback.length,
          feedback: workFeedback.map((item) => ({
            id: item.id,
            strength: item.strength,
            improvement: item.improvement,
            alternative: item.alternative,
            created_at: item.created_at,
          })),
        };
      })
      .sort(
        (a, b) =>
          (a.group_number ?? 0) - (b.group_number ?? 0)
      );

    return NextResponse.json({
      success: true,
      works: result,
    });
  } catch (error) {
    console.error("Public feedback API 發生錯誤：", error);

    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
