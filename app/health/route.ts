import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    roll_no: "2500320100322",
    problem: 2,
    variant: "22",
    commit: process.env.VERCEL_GIT_COMMIT_SHA || "local-development"
  });
}
