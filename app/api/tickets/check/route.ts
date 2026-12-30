import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { fetchAllPages } from "@/lib/db";

interface TicketRow {
  code: string;
  phone: string;
  lottery_id: string;
  lottery_name: string;
  purchase_date: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone");
  const lotteryId = searchParams.get("lotteryId");

  if (!phone || !/^\d{8}$/.test(phone)) {
    return NextResponse.json({ error: "8 оронтой утасны дугаар шаардлагатай" }, { status: 400 });
  }

  const db = createAdminClient();
  let rows: TicketRow[];
  try {
    rows = await fetchAllPages<TicketRow>((options) => {
      let q = db
        .from("tickets")
        .select("code, phone, lottery_id, lottery_name, purchase_date", options)
        .eq("phone", phone);
      if (lotteryId) q = q.eq("lottery_id", lotteryId);
      // (lottery_id, code) breaks created_at ties so pages never skip or repeat rows.
      return q
        .order("created_at", { ascending: true })
        .order("lottery_id", { ascending: true })
        .order("code", { ascending: true });
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch tickets" },
      { status: 500 }
    );
  }

  const tickets = rows.map((r) => ({
    code: r.code,
    phone: r.phone,
    lotteryId: r.lottery_id,
    lotteryName: r.lottery_name,
    purchaseDate: r.purchase_date,
  }));
  return NextResponse.json({ tickets });
}
