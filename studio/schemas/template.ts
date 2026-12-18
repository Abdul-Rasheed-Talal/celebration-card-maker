import { defineField, defineType } from "sanity";
import { TemplateVisualEditor } from "../components/TemplateVisualEditor";

/**
 * Mirrors one entry of data/templates-catalog.json plus optional SEO/tag fields.
 * The build (scripts/fetch-sanity.mjs) merges Sanity templates over the
 * local JSON by id (the slug below): same id replaces, new id is added.
 * Managers can upload PNG, JPG, or WebP — the build automatically converts
 * every artwork to optimised WebP and auto-cuts transparent photo windows.
 */

const textField = defineField({
  name: "texts",
  title: "Visual Card Designer & Editable Text",
  type: "array",
  group: "editor",
  description:
    "Drag text layers & photo frames right on your uploaded PNG/WebP. Every text line is live-editable by visitors on the website.",
  components: {
    input: TemplateVisualEditor,
  },
  of: [
    {
      type: "object",
      name: "cardText",
      fields: [
        defineField({
          name: "key",
          title: "Field",
          type: "string",
          options: {
            list: [
              { title: "Title (headline)", value: "title" },
              { title: "Name", value: "name" },
              { title: "Message", value: "message" },
              { title: "Date / call to action", value: "date" },
              { title: "Venue (invitations)", value: "venue" },
              { title: "RSVP (invitations)", value: "rsvp" },
            ],
          },
          validation: (r) => r.required(),
        }),
        defineField({ name: "default", title: "Default text", type: "string" }),
        defineField({
          name: "x",
          title: "X position %",
          type: "number",
          initialValue: 50,
          validation: (r) => r.required().min(0).max(100),
        }),
        defineField({
          name: "y",
          title: "Y position %",
          type: "number",
          validation: (r) => r.required().min(0).max(100),
        }),
        defineField({
          name: "font",
          type: "string",
          initialValue: "Inter",
          options: {
            list: [
              { title: "Playfair Display (Classic Serif)", value: "Playfair Display" },
              { title: "Inter (Clean Modern)", value: "Inter" },
              { title: "Great Vibes (Script)", value: "Great Vibes" },
            ],
          },
          validation: (r) => r.required(),
        }),
        defineField({
          name: "size",
          title: "Font size (px at full card size)",
          type: "number",
          validation: (r) => r.required().positive(),
        }),
        defineField({
          name: "color",
          title: "Colour (hex)",
          type: "string",
          initialValue: "#ffffff",
          validation: (r) =>
            r.required().regex(/^#[0-9a-fA-F]{3,8}$/, { name: "hex colour" }),
        }),
        defineField({
          name: "align",
          type: "string",
          initialValue: "center",
          options: { list: ["left", "center", "right"], layout: "radio" },
          validation: (r) => r.required(),
        }),
      ],
      preview: {
        select: { title: "key", subtitle: "default" },
      },
    },
  ],
  validation: (rule) => rule.required().min(1),
});

const photoArea = (
  name: string,
  title: string,
  description: string,
  shapes: string[],
  group: string,
  collapsed = false,
) =>
  defineField({
    name,
    title,
    type: "object",
    group,
    options: { collapsible: true, collapsed },
    description,
    fields: [
      defineField({ name: "x", title: "X %", type: "number", validation: (r) => r.min(0).max(100) }),
      defineField({ name: "y", title: "Y %", type: "number", validation: (r) => r.min(0).max(100) }),
      defineField({
        name: "width",
        title: "Width %",
        type: "number",
        validation: (r) => r.positive().max(100),
      }),
      defineField({
        name: "height",
        title: "Height %",
        type: "number",
        validation: (r) => r.positive().max(100),
      }),
      defineField({
        name: "radius",
        title: "Corner radius % (rounded-rect only)",
        type: "number",
        validation: (r) => r.min(0).max(50),
      }),
      defineField({
        name: "shape",
        type: "string",
        options: { list: shapes },
        validation: (r) => r.required(),
      }),
    ],
  });

export const template = defineType({
  name: "template",
  title: "Card Template",
  type: "document",
  groups: [
    { name: "design", title: "1. Design & Artwork", default: true },
    { name: "editor", title: "2. Text & Photo Layout" },
    { name: "seo", title: "3. SEO, Description & Tags" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Template Title",
      type: "string",
      group: "design",
      description: "Shown on the website & card gallery, e.g. Gold Balloons Birthday Card.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Template ID (URL slug)",
      type: "slug",
      group: "design",
      description:
        "Click Generate to create automatically from the Title. Lowercase letters, numbers and hyphens only.",
      options: { source: "title", maxLength: 90 },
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
      name: "category",
      title: "Category",
      type: "reference",
      group: "design",
      to: [{ type: "category" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "background",
      title: "Template Image (PNG, JPG, or WebP)",
      type: "image",
      group: "design",
      description:
        "Upload your template artwork as PNG, JPG, or WebP (without the editable words baked in). Automatically converted to fast WebP at build time!",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "layout",
      title: "Card Layout Size",
      type: "string",
      group: "design",
      initialValue: "portrait",
      options: {
        list: [
          { title: "Portrait (900×1200)", value: "portrait" },
          { title: "Square (1080×1080)", value: "square" },
          { title: "Landscape (1280×720)", value: "landscape" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "isInvitation",
      title: "Invitation template",
      type: "boolean",
      group: "design",
      initialValue: false,
      description: "Turn on for invitations (birthday party, wedding, dholki, mehndi, etc.).",
    }),
    defineField({
      name: "isPremium",
      title: "Premium template",
      type: "boolean",
      group: "design",
      initialValue: false,
    }),
    defineField({
      name: "overlay",
      title: "Custom Overlay PNG (optional — advanced)",
      type: "image",
      group: "design",
      description:
        "Usually leave empty! If you enable a Photo Window, the build automatically cuts out the transparent photo frame from your background PNG.",
    }),
    textField,
    photoArea(
      "photoWindow",
      "Photo window coordinates (synced with visual designer)",
      "Automatically updated when you drag/resize the Photo Frame above.",
      ["rounded-rect", "arch", "oval", "circle", "heart", "diamond", "star"],
      "editor",
      true,
    ),
    photoArea(
      "photo",
      "Photo fallback area (optional)",
      "Defaults are applied automatically if left empty.",
      ["rounded", "circle", "oval"],
      "editor",
      true,
    ),
    defineField({
      name: "seoTitle",
      title: "SEO Title (Google & browser tab)",
      type: "string",
      group: "seo",
      description:
        "Optional custom Google title (50–65 chars recommended). Leave blank to auto-generate from Template Title.",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Meta Description",
      type: "text",
      rows: 3,
      group: "seo",
      description:
        "Optional Google snippet description (120–160 chars recommended). Leave blank to auto-generate.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "description",
      title: "Template Description (shown on page)",
      type: "text",
      rows: 4,
      group: "seo",
      description:
        "Helpful description shown on the template's page explaining the style, occasion, and best use.",
    }),
    defineField({
      name: "tags",
      title: "Search & SEO Tags",
      type: "array",
      group: "seo",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description:
        "Press Enter after each tag (e.g. gold balloons, kids birthday, floral, whatsapp). Helps visitors find this card in Search and boosts SEO.",
    }),
    defineField({
      name: "alt",
      title: "Image Alt Text (SEO & accessibility)",
      type: "string",
      group: "seo",
      description:
        "Short visual description of the design, e.g. Gold balloons birthday card template. Leave blank to reuse Template Title.",
    }),
    defineField({
      name: "occasion",
      title: "Occasion label override (optional)",
      type: "string",
      group: "seo",
      description: "Leave empty to automatically inherit the Category's event label.",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category.name",
      media: "background",
    },
    prepare({ title, subtitle, media }) {
      return {
        title: title || "Untitled template",
        subtitle: subtitle ? `${subtitle}` : "No category selected",
        media,
      };
    },
  },
});
