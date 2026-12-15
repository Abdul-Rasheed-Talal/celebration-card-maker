import { defineField, defineType } from "sanity";

/**
 * Mirrors one entry of data/templates-catalog.json exactly.
 * The build (scripts/fetch-sanity.mjs) merges Sanity templates over the
 * local JSON by id (the slug below): same id replaces, new id is added.
 * Background/overlay images are downloaded at build time into
 * public/templates/<category>/ — the site itself never calls Sanity.
 */

const textField = defineField({
  name: "texts",
  title: "Editable text lines",
  type: "array",
  description:
    "Each line the user can edit. Positions are percentages of the card (x: 0 left – 100 right, y: 0 top – 100 bottom). Copy a similar existing template as a starting point.",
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
          description: "Font name used by the editor, e.g. Playfair Display or Inter.",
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

const photoArea = (name: string, title: string, description: string, shapes: string[]) =>
  defineField({
    name,
    title,
    type: "object",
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
  fields: [
    defineField({
      name: "slug",
      title: "Template ID (slug)",
      type: "slug",
      description:
        "Unique ID and URL part, e.g. birthday-gold-balloons-01. Lowercase letters, numbers and hyphens. Reusing an existing ID replaces that template on the site.",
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
      name: "title",
      title: "Template name",
      type: "string",
      description: "Shown on the template page, e.g. Gold Balloons Birthday Card.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "occasion",
      title: "Occasion label (optional)",
      type: "string",
      description: "Leave empty to inherit the category's event label.",
    }),
    defineField({
      name: "layout",
      type: "string",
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
      name: "background",
      title: "Background image",
      type: "image",
      description:
        "Full card artwork (WebP preferred). Upload at the layout size above. Text and photo sit on top of this.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "overlay",
      title: "Overlay image (optional)",
      type: "image",
      description:
        "Transparent frame artwork drawn over the user's photo. Only needed for photo-window designs; leave empty otherwise.",
    }),
    textField,
    photoArea(
      "photo",
      "Photo area",
      "Where the user's photo can be placed (centre-based x/y, size in %). Defaults are applied if left empty.",
      ["rounded", "circle", "oval"],
    ),
    photoArea(
      "photoWindow",
      "Photo window (optional)",
      "Cut-out window in the artwork the photo shows through. Leave empty for designs without a window.",
      ["rounded-rect", "arch", "oval", "circle", "heart", "diamond", "star"],
    ),
    defineField({
      name: "isPremium",
      title: "Premium template",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "isInvitation",
      title: "Invitation template",
      type: "boolean",
      initialValue: false,
      description: "Turn on for invitation designs (adds venue/RSVP handling).",
    }),
    defineField({
      name: "alt",
      title: "Image alt text (SEO)",
      type: "string",
      description: "Describe the design, e.g. Gold balloons birthday card template.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current", media: "background" },
  },
});
