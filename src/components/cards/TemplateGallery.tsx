import TemplateCard from "./TemplateCard";
import type { CardTemplate } from "@/lib/types";

export default function TemplateGallery({
  templates,
  heading,
}: {
  templates: CardTemplate[];
  heading?: string;
}) {
  return (
    <section className="section-block">
      {heading ? <h2>{heading}</h2> : null}
      <div className="template-grid">
        {templates.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
}
