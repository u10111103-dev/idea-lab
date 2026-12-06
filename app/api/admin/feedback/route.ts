
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "伺服器資料庫設定不完整" },
        { status: 500 }
      );
    }

    const authHeader = request.headers.get("authorization");
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!accessToken) {
      return NextResponse.json(
        { error: "尚未登入，請重新登入" },
        { status: 401 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: userData, error: userError } =
      await supabase.auth.getUser(accessToken);

    if (userError || !userData.user) {
      return NextResponse.json(
        { error: "登入驗證失敗" },
        { status: 401 }
      );
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      return NextResponse.json(
        { error: "沒有教師管理權限" },
        { status: 403 }
      );
    }

    const { data: feedbackList, error: feedbackError } = await supabase
      .from("feedback")
      .select("id, work_id, strength, improvement, alternative, created_at")
      .order("created_at", { ascending: false });

    if (feedbackError) {
      return NextResponse.json(
        { error: `回饋讀取失敗：${feedbackError.message}` },
        { status: 500 }
      );
    }

    const { data: works, error: worksError } = await supabase
      .from("works")
      .select("id, title, group_id");

    if (worksError) {
      return NextResponse.json(
        { error: `作品資料讀取失敗：${worksError.message}` },
        { status: 500 }
      );
    }

    const { data: groups, error: groupsError } = await supabase
      .from("groups")
      .select("id, group_number");

    if (groupsError) {
      return NextResponse.json(
        { error: `小組資料讀取失敗：${groupsError.message}` },
        { status: 500 }
      );
    }

    const workMap = new Map(
      works.map((work) => [work.id, work])
    );

    const groupMap = new Map(
      groups.map((group) => [group.id, group.group_number])
    );

    const result = feedbackList.map((item) => {
      const work = workMap.get(item.work_id);

      return {
        id: item.id,
        work_id: item.work_id,
        title: work?.title ?? "未知作品",
        group_number: work
          ? groupMap.get(work.group_id) ?? null
          : null,
        strength: item.strength,
        improvement: item.improvement,
        alternative: item.alternative,
        created_at: item.created_at,
      };
    });

    return NextResponse.json({
      success: true,
      feedback: result,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
