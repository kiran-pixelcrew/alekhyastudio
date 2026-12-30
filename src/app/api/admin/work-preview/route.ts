import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getSelectedWorkImages } from "@/lib/gallery";

/** Exactly what the public Work page renders, from the same query. */
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  return NextResponse.json({ images: (await getSelectedWorkImages()) ?? [] });
}
