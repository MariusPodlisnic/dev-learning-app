import { DATABASES_AND_ARCHITECTURE_ARTICLES } from "./databasesAndArchitecture";
import { INTERNET_AND_COMPUTERS_ARTICLES } from "./internetAndComputers";
import { SECURITY_AND_AI_ARTICLES } from "./securityAndAi";
import type {
  ReadingArticle,
  ReadingSubject,
  ReadingSubjectId,
} from "./types";

export * from "./types";

export const READING_SUBJECTS: readonly ReadingSubject[] = [
  {
    id: "internet",
    title: "How the Internet Actually Works",
    shortTitle: "Internet",
    tagline:
      "What really happens when you open a website, how apps talk to servers, and why pages load fast worldwide.",
    accent: "#38BDF8",
    badge: "NETWORKING",
    icon: "lib_subj_internet",
  },
  {
    id: "computers",
    title: "Under the Hood of Computers",
    shortTitle: "Computers",
    tagline:
      "How computers remember your variables, run code fast, juggle many tasks at once, and store text as 0s and 1s.",
    accent: "#B8FF3B",
    badge: "SYSTEMS CORE",
    icon: "lib_subj_computers",
  },
  {
    id: "databases",
    title: "Databases & Storage Engines",
    shortTitle: "Databases",
    tagline:
      "How apps save millions of records, find one user in milliseconds, keep money transfers safe, and speed up repeat reads.",
    accent: "#FFDE59",
    badge: "DATA & STORAGE",
    icon: "lib_subj_databases",
  },
  {
    id: "architecture",
    title: "Software Engineering & Architecture",
    shortTitle: "Architecture",
    tagline:
      "How Git saves snapshots of your work, how big apps stay organized, and how teams ship updates without breaking things.",
    accent: "#C4B5FD",
    badge: "ENGINEERING",
    icon: "lib_subj_architecture",
  },
  {
    id: "security",
    title: "Security & Auth Essentials",
    shortTitle: "Security",
    tagline:
      "How websites remember who is logged in, how passwords stay protected even after leaks, and how apps stop common attacks.",
    accent: "#FF90E8",
    badge: "AUTH & SAFETY",
    icon: "lib_subj_security",
  },
  {
    id: "ai_modern",
    title: "AI & Modern Tech",
    shortTitle: "AI & Tech",
    tagline:
      "How AI chatbots turn text into answers, how AI searches your own notes, and how video apps stream smoothly on weak Wi-Fi.",
    accent: "#6EE7B7",
    badge: "MODERN TECH",
    icon: "lib_subj_ai_modern",
  },
] as const;

export const READING_ARTICLES: readonly ReadingArticle[] = [
  ...INTERNET_AND_COMPUTERS_ARTICLES,
  ...DATABASES_AND_ARCHITECTURE_ARTICLES,
  ...SECURITY_AND_AI_ARTICLES,
];

const SUBJECT_BY_ID: Record<ReadingSubjectId, ReadingSubject> =
  READING_SUBJECTS.reduce(
    (acc, subject) => {
      acc[subject.id] = subject;
      return acc;
    },
    {} as Record<ReadingSubjectId, ReadingSubject>,
  );

export function getReadingSubjectById(
  subjectId: ReadingSubjectId,
): ReadingSubject {
  return SUBJECT_BY_ID[subjectId];
}

export function getArticlesForSubject(
  subjectId: ReadingSubjectId,
): ReadingArticle[] {
  return READING_ARTICLES.filter((article) => article.subjectId === subjectId);
}

export function getReadingSubjectProgress(
  subjectId: ReadingSubjectId,
  readIds: Record<string, boolean>,
): { readCount: number; totalCount: number; ratio: number } {
  const articles = getArticlesForSubject(subjectId);
  const totalCount = articles.length;
  const readCount = articles.reduce(
    (sum, article) => sum + (readIds[article.id] ? 1 : 0),
    0,
  );
  return {
    readCount,
    totalCount,
    ratio: totalCount > 0 ? readCount / totalCount : 0,
  };
}

export function searchReadingArticles(query: string): ReadingArticle[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return READING_ARTICLES.filter((article) => {
    const subject = SUBJECT_BY_ID[article.subjectId];
    const haystack = [
      article.title,
      article.tldr,
      subject?.title || "",
      subject?.badge || "",
      ...article.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}
