import { NextResponse } from "next/server";
import { getPollByCode, getResults } from "@/lib/polls";
import { percentage } from "@/lib/validation";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  try {
    const data = await getPollByCode(code);
    if (!data) {
      return NextResponse.json(
        { error: "Poll not found" },
        { status: 404, headers: CORS_HEADERS },
      );
    }

    const results = await getResults(data.poll.id);
    const total = results.reduce((sum, row) => sum + row.votes, 0);

    return NextResponse.json(
      {
        question: data.poll.question,
        is_open: data.poll.is_open,
        total_votes: total,
        options: results.map((row) => ({
          label: row.label,
          votes: row.votes,
          percentage: percentage(row.votes, total),
        })),
      },
      {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Results are temporarily unavailable" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
