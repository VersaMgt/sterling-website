import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";

const { notFound } = site;

export const metadata: Metadata = { title: notFound.metaTitle };

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 overflow-clip bg-midnight px-(--gutter) py-20 text-center">
      <div
        aria-hidden
        className="absolute top-full left-1/2 -z-10 size-[max(120vw,900px)] -translate-x-1/2 -translate-y-[18svh] rounded-full bg-deep-teal shadow-[0_0_0_1.5px_rgb(255_241_224/0.85),0_0_70px_8px_rgb(216_247_154/0.55),0_0_220px_40px_rgb(54_209_155/0.16)]"
      />
      <h1 className="text-title">{notFound.title}</h1>
      <p className="text-lead text-silver">{notFound.text}</p>
      <Button href={`${process.env.NEXT_PUBLIC_BASE_PATH}/`} className="mt-2">
        {notFound.action}
      </Button>
    </main>
  );
}
