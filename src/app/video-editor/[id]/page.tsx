import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VideoEditor from "@/components/video/VideoEditor";
import { findVideoTemplate, VIDEO_TEMPLATES } from "@/lib/video-templates";

export function generateStaticParams() {
  return VIDEO_TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const template = findVideoTemplate(id);
  if (!template) return {};
  return {
    title: { absolute: `Create ${template.title} | QuickCard` },
    description: `Customise ${template.title} and share a playable animated video card link for free.`,
    robots: { index: false, follow: true },
  };
}

export default async function VideoEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const template = findVideoTemplate(id);
  if (!template) notFound();

  return (
    <section className="editor-page">
      <VideoEditor template={template} />
    </section>
  );
}
