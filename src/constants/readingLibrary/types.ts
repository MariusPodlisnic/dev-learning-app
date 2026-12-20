import type { StudioIconName } from "../../components/StudioIcon";

export type ReadingSubjectId =
  | "internet"
  | "computers"
  | "databases"
  | "architecture"
  | "security"
  | "ai_modern"
  | "frontend"
  | "os_linux"
  | "cloud"
  | "graphics_games"
  | "everyday_tech"
  | "languages";

export interface ReadingDiagramStep {
  label: string;
  badge: string;
  detail: string;
  metric?: string;
}

export interface ReadingToggleBlock {
  title: string;
  value: string;
  tone?: "accent" | "neutral" | "warn";
}

export interface ReadingToggleMode {
  id: string;
  label: string;
  badge: string;
  summary: string;
  blocks: readonly ReadingToggleBlock[];
  metric: string;
}

export interface ReadingStackLayer {
  label: string;
  badge: string;
  scalePct: number;
  detail: string;
  metric: string;
}

export interface ReadingMatrixOption {
  id: string;
  title: string;
  badge: string;
  bestFor: string;
  tradeoff: string;
  highlight: string;
}

export type ReadingDiagramSpec =
  | {
      kind: "pipeline_steps";
      title: string;
      subtitle: string;
      steps: readonly ReadingDiagramStep[];
    }
  | {
      kind: "toggle_compare";
      title: string;
      subtitle: string;
      modes: readonly ReadingToggleMode[];
    }
  | {
      kind: "layered_stack";
      title: string;
      subtitle: string;
      layers: readonly ReadingStackLayer[];
    }
  | {
      kind: "matrix_grid";
      title: string;
      subtitle: string;
      options: readonly ReadingMatrixOption[];
    };

export interface ReadingArticleSection {
  heading: string;
  body: string;
  bullets?: readonly string[];
}

export interface ReadingArticle {
  id: string;
  subjectId: ReadingSubjectId;
  icon: StudioIconName;
  title: string;
  readMinutes: number;
  tldr: string;
  sections: readonly ReadingArticleSection[];
  diagram: ReadingDiagramSpec;
  whyItMatters: string;
  commonMyth: string;
  keywords: readonly string[];
}

export interface ReadingSubject {
  id: ReadingSubjectId;
  title: string;
  shortTitle: string;
  tagline: string;
  accent: string;
  badge: string;
  icon: StudioIconName;
}
