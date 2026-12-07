
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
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

    // 驗證登入者身分
    const { data: userData, error: userError } =
      await supabase.auth.getUser(token);

    if (userError || !userData.user) {
      return NextResponse.json(
        { error: "登入驗證失敗，請重新登入" },
        { status: 401 }
      );
    }

    // 確認是否為教師管理者
    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (adminError) {
      return NextResponse.json(
        { error: `管理者資料查詢失敗：${adminError.message}` },
        { status: 500 }
      );
    }

    if (!admin) {
      return NextResponse.json(
        { error: "資料庫中找不到此帳號的教師管理紀錄" },
        { status: 403 }
      );
    }

    // 讀取四個小組
    const { data: groups, error: groupError } = await supabase
      .from("groups")
      .select("id, group_number")
      .order("group_number");

    if (groupError) {
      return NextResponse.json(
        { error: `無法讀取小組資料：${groupError.message}` },
        { status: 500 }
      );
    }

    // 讀取所有作品，包含影片儲存路徑
    const { data: works, error: workError } = await supabase
      .from("works")
      .select(
        "id, title, group_id, is_published, is_feedback_open, video_path"
      );

    if (workError) {
      return NextResponse.json(
        { error: `無法讀取作品資料：${workError.message}` },
        { status: 500 }
      );
    }

    // 為每個作品產生一小時有效的安全播放網址
    const worksWithVideo = await Promise.all(
      (works ?? []).map(async (work) => {
        if (!work.video_path) {
          return {
            ...work,
            video_url: null,
          };
        }

        const { data: signedData, error: signedError } =
          await supabase.storage
            .from("idea-lab-videos")
            .createSignedUrl(work.video_path, 3600);

        if (signedError) {
          console.error(
            "影片網址產生失敗：",
            work.id,
            signedError.message
          );

          return {
            ...work,
            video_url: null,
          };
        }

        return {
          ...work,
          video_url: signedData.signedUrl,
        };
      })
    );

    return NextResponse.json({
      success: true,
      groups,
      works: worksWithVideo,
    });
  } catch (error) {
    console.error("教師後台載入錯誤：", error);

    return NextResponse.json(
      { error: "伺服器發生錯誤" },
      { status: 500 }
    );
  }
}
