import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PresentationScreen } from "@/components/PresentationScreen";
import { getPollByCode, getPublicUrl, getResults } from "@/lib/polls";
import { parseAltUrls } from "@/lib/image-utils";

export const metadata: Metadata = { title: "Live presentation" };

export default function PresentPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<PresentSkeleton />}>
      <PresentContent params={params} />
    </Suspense>
  );
}

async function PresentContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  await connection();

  const data = await getPollByCode(code);
  if (!data) notFound();

  const [results, voteUrl] = await Promise.all([
    getResults(data.poll.id),
    getPublicUrl(data.poll.code),
  ]);

  return (
    <PresentationScreen
      poll={data.poll}
      results={results}
      voteUrl={voteUrl}
      images={Object.fromEntries(
        data.options.map((o) => [
          o.id,
          o.media_type !== "video" && o.media_url
            ? [o.media_url, ...parseAltUrls(o.media_alt_urls)]
            : [],
        ]),
      )}
    />
  );
}

function PresentSkeleton() {
  return (
    <main className="page-glow grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto h-6 w-40 animate-pulse rounded-full bg-orange/[0.06]" />
        <div className="mx-auto mt-8 h-16 w-full animate-pulse rounded-2xl bg-orange/[0.06]" />
        <div className="mx-auto mt-4 h-16 w-4/5 animate-pulse rounded-2xl bg-orange/[0.05]" />
        <p className="mt-8 text-sm font-semibold text-cream/35">
          Warming up the big screen…
        </p>
      </div>
    </main>
  );
}
