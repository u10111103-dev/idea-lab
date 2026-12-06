
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "伺服器設定不完整" },
        { status: 500 }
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

    const { data: works, error: worksError } = await supabase
      .from("works")
      .select(
        "id, group_id, title, problem_description, solution_description, video_path, updated_at, is_published, is_feedback_open"
      )
      .eq("is_published", true)
      .order("updated_at", { ascending: false });

    if (worksError) {
      return NextResponse.json(
        { error: `作品讀取失敗：${worksError.message}` },
        { status: 500 }
      );
    }

    const { data: groups, error: groupsError } = await supabase
      .from("groups")
      .select("id, group_number");

    if (groupsError) {
      return NextResponse.json(
        { error: `組別讀取失敗：${groupsError.message}` },
        { status: 500 }
      );
    }

    const groupMap = new Map(
      groups.map((group) => [group.id, group.group_number])
    );

    const galleryWorks = await Promise.all(
      works.map(async (work) => {
        let mediaUrl = null;

        if (work.video_path) {
          const { data: signedUrlData, error: signedUrlError } =
            await supabase.storage
              .from("idea-lab-videos")
              .createSignedUrl(work.video_path, 3600);

          if (!signedUrlError && signedUrlData) {
            mediaUrl = signedUrlData.signedUrl;
          }
        }

        return {
          id: work.id,
          group_id: work.group_id,
          group_number: groupMap.get(work.group_id) ?? null,
          title: work.title,
          problem_description: work.problem_description,
          solution_description: work.solution_description,
          media_url: mediaUrl,
          updated_at: work.updated_at,
          is_feedback_open: work.is_feedback_open,
        };
      })
    );

    return NextResponse.json({
      success: true,
      works: galleryWorks,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
