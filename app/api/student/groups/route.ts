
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

    const { data: groups, error } = await supabase
      .from("groups")
      .select("id, group_number")
      .order("group_number");

    if (error) {
      return NextResponse.json(
        { error: `無法讀取組別資料：${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      groups,
    });
  } catch {
    return NextResponse.json(
      { error: "伺服器發生錯誤" },
      { status: 500 }
    );
  }
}
