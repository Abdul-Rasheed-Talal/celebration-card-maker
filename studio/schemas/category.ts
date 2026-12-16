import { defineField, defineType } from "sanity";

/**
 * Mirrors one entry of data/content/categories.json exactly.
 * The build (scripts/fetch-sanity.mjs) merges Sanity categories over the
 * local JSON by slug: same slug replaces, new slug is added.
 */
export const category = defineType({
  name: "category",
  title: "Card Category",
  type: "document",
  fields: [
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      description:
        "URL part, e.g. birthday-cards. Lowercase letters, numbers and hyphens only. Changing a live slug breaks existing links.",
      options: { source: "name", maxLength: 80 },
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            value?.current && /^[a-z0-9-]+$/.test(value.current)
              ? true
              : "Use lowercase letters, numbers and hyphens only",
          ),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "Shown in menus, e.g. Birthday Cards.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "event",
      title: "Event / occasion label",
      type: "string",
      description: "Short label, e.g. Birthday. Templates inherit this unless overridden.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "SEO title",
      type: "string",
      description: "Browser/Google title, e.g. Free Birthday Cards to Personalise | QuickCard",
      validation: (rule) => rule.required().max(90),
    }),
    defineField({
      name: "description",
      title: "SEO description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(220),
    }),
    defineField({
      name: "intro",
      title: "Intro paragraph",
      type: "text",
      rows: 6,
      description: "Paragraph shown on the category page.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "ideas",
      title: "Message ideas paragraph",
      type: "text",
      rows: 6,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      of: [
        {
          type: "object",
          name: "faq",
          fields: [
            defineField({ name: "question", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "answer",
              type: "text",
              rows: 3,
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "question" } },
        },
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "slug.current" },
  },
});
