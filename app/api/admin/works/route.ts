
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

    // 取得教師登入 Token
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: "請先登入教師帳號" },
        { status: 401 }
      );
    }

    // 建立伺服器端資料庫連線
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // 驗證教師登入身分
    const { data: userData, error: userError } =
      await supabase.auth.getUser(token);

    if (userError || !userData.user) {
      return NextResponse.json(
        { error: "登入驗證失敗" },
        { status: 401 }
      );
    }

    // 確認是否具有教師管理權限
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

    // 取得作品資料
    const body = await request.json();

    const group_id = body.group_id;
    const title = body.title;
    const problem_description = body.problem_description;
    const solution_description = body.solution_description;

    // 檢查資料格式
    if (
      typeof group_id !== "string" ||
      typeof title !== "string" ||
      typeof problem_description !== "string" ||
      typeof solution_description !== "string"
    ) {
      return NextResponse.json(
        { error: "作品資料格式不正確" },
        { status: 400 }
      );
    }

    if (
      !title.trim() ||
      !problem_description.trim() ||
      !solution_description.trim() ||
      title.length > 100 ||
      problem_description.length > 2000 ||
      solution_description.length > 2000
    ) {
      return NextResponse.json(
        { error: "請填寫完整資料，作品名稱最多100字，問題與解方描述各最多2000字" },
        { status: 400 }
      );
    }

    // 確認小組是否存在
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("id")
      .eq("id", group_id)
      .maybeSingle();

    if (groupError || !group) {
      return NextResponse.json(
        { error: "找不到指定的小組" },
        { status: 404 }
      );
    }

    // 新增或更新該組作品
    const { data: work, error: saveError } = await supabase
      .from("works")
      .upsert(
        {
          group_id,
          title: title.trim(),
          problem_description: problem_description.trim(),
          solution_description: solution_description.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "group_id" }
      )
      .select("id, group_id, title, problem_description, solution_description")
      .single();

    if (saveError) {
      return NextResponse.json(
        { error: `作品儲存失敗：${saveError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "作品儲存成功",
      work,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "伺服器設定不完整" },
        { status: 500 }
      );
    }

    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: "請先登入教師帳號" },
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
      await supabase.auth.getUser(token);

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

    const body = await request.json();
    const { work_id, is_published, is_feedback_open } = body;

    if (typeof work_id !== "string") {
      return NextResponse.json(
        { error: "作品編號不正確" },
        { status: 400 }
      );
    }

    const updates: {
      is_published?: boolean;
      is_feedback_open?: boolean;
      updated_at: string;
    } = {
      updated_at: new Date().toISOString(),
    };

    if (typeof is_published === "boolean") {
      updates.is_published = is_published;
    }

    if (typeof is_feedback_open === "boolean") {
      updates.is_feedback_open = is_feedback_open;
    }

    if (
      updates.is_published === undefined &&
      updates.is_feedback_open === undefined
    ) {
      return NextResponse.json(
        { error: "沒有提供要修改的設定" },
        { status: 400 }
      );
    }

    const { data: work, error: updateError } = await supabase
      .from("works")
      .update(updates)
      .eq("id", work_id)
      .select("id, title, is_published, is_feedback_open")
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `作品設定更新失敗：${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "作品設定更新成功",
      work,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤" },
      { status: 500 }
    );
  }
}
