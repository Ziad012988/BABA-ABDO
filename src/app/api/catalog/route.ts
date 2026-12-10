import { NextResponse } from "next/server";
import { readCatalog } from "../../../data/server-catalog";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    return NextResponse.json(await readCatalog(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public catalog is unavailable", error);
    return NextResponse.json({ error: "catalog_unavailable" }, { status: 503 });
  }
}
