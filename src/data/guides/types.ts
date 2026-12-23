export interface GuideSchematicNode {
  chapterId: string;
  index: string;
  label: string;
  output: string;
}

export interface GuideMarginNote {
  label: string;
  text: string;
}

export type GuideBlock =
  | {
      type: "prose";
      paragraphs: string[];
      list?: {
        ordered?: boolean;
        items: { lead: string; detail: string }[];
      };
    }
  | {
      type: "checklist";
      title: string;
      items: { id: string; task: string; criteria: string }[];
    }
  | {
      type: "matrix";
      leftTitle: string;
      rightTitle: string;
      rows: { left: string; right: string }[];
    }
  | {
      type: "artifact";
      filename: string;
      language: string;
      code: string;
    }
  | {
      type: "callout";
      title: string;
      body: string;
    };

export interface GuideChapter {
  id: string;
  number: string;
  title: string;
  lead: string;
  marginNote?: GuideMarginNote;
  blocks: GuideBlock[];
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideDownload {
  label: string;
  href: string;
  note?: string;
}

export interface GuideDocument {
  slug: string;
  code: string;
  title: string;
  summary: string;
  topic: string;
  updated: string;
  readingMinutes: number;
  author: string;
  authorRole: string;
  schematic: {
    caption: string;
    nodes: GuideSchematicNode[];
  };
  pdfDownload?: GuideDownload;
  chapters: GuideChapter[];
  faqs?: GuideFaqItem[];
  relatedSlugs: string[];
}
