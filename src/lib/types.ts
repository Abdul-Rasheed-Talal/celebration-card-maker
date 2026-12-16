export type CategoryFaq = {
  question: string;
  answer: string;
};

export type NavCategory = {
  slug: string;
  name: string;
  event: string;
};

export type CardCategory = NavCategory & {
  title: string;
  description: string;
  intro: string;
  ideas: string;
  faqs: [string, string][];
};

export type CardTextKey = "title" | "name" | "message" | "date" | "venue" | "rsvp";

export type CardText = {
  key: CardTextKey;
  default: string;
  x: number;
  y: number;
  font: string;
  size: number;
  color: string;
  align: "left" | "center" | "right";
};

export type PhotoArea = {
  x: number;
  y: number;
  width: number;
  height: number;
  shape: "circle" | "oval" | "rounded";
};

export type PhotoWindow = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  shape: "rounded-rect" | "circle" | "arch" | "oval" | "heart" | "diamond" | "star";
};

export type CardLayerKey = CardTextKey | "photo";

export type LayerPosition = {
  x: number;
  y: number;
};

export type PhotoFitMode = "cover" | "contain";

export type PhotoTransform = {
  x: number;
  y: number;
  scale: number;
  rotate?: number;
  fit?: PhotoFitMode;
  focalY?: number;
};

export type CardFontStyle = "classic" | "modern" | "script";

export type CardLayout = "portrait" | "square" | "landscape";

export type CardTemplate = {
  id: string;
  occasion: string;
  category: string;
  title: string;
  layout?: CardLayout;
  isInvitation?: boolean;
  isPremium: boolean;
  background: string;
  width: number;
  height: number;
  texts: CardText[];
  photo: PhotoArea;
  photoWindow: PhotoWindow | null;
  alt: string;
  seoTitle?: string;
  seoDescription?: string;
  description?: string;
  tags?: string[];
};
