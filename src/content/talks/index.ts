import type { Localized } from "@/i18n/config";

export type Slide = { title: string; lines: string[] };

export type TalkLinks = { video?: string; repo?: string; slides?: string };

export type Talk = {
  slug: string;
  /** ISO date; `YYYY-MM` or `YYYY` when the exact day is unknown. */
  date: string;
  event: string;
  /** Spoken language as an ISO code. */
  language?: string;
  title: Localized;
  summary: Localized;
  links: TalkLinks;
  /** Typed slide data; the viewer renders only when set. */
  slides?: Localized<Slide[]>;
};

export const talks: readonly Talk[] = [
  {
    slug: "mao-na-massa-terraform",
    date: "2025-06-17",
    event: "Café com Código · PodCodar",
    title: { en: "Mão na massa Terraform", pt: "Mão na massa Terraform" },
    summary: {
      en: "Hands-on follow-up to the Terraform intro, built live.",
      pt: "Continuação prática da introdução ao Terraform, feita ao vivo.",
    },
    links: { repo: "https://github.com/vzsoares/mao-na-massa-terraform" },
  },
  {
    slug: "python-sudeste-2025",
    date: "2025",
    event: "Python Sudeste 2025",
    title: {
      en: "Lightning talk: burnout in tech and community",
      pt: "Lightning talk: burnout em tech e participação na comunidade",
    },
    summary: {
      en: "Lightning talk on burnout in tech and why taking part in a community matters.",
      pt: "Lightning talk sobre burnout em tech e a importância de participar de uma comunidade.",
    },
    links: {},
  },
  {
    slug: "introducao-ao-terraform",
    date: "2024-09-26",
    event: "PodCodar meetup",
    title: { en: "Introdução ao Terraform", pt: "Introdução ao Terraform" },
    summary: {
      en: "Terraform fundamentals, from first resource to state.",
      pt: "Fundamentos de Terraform, do primeiro recurso ao state.",
    },
    links: {
      video: "https://www.youtube.com/watch?v=excc_O1catU",
      repo: "https://github.com/vzsoares/introducao-ao-terraform",
    },
  },
  {
    slug: "corrente-de-responsabilidade",
    date: "2024-08-06",
    event: "Café com Código · PodCodar",
    title: {
      en: "Corrente de Responsabilidade na Prática",
      pt: "Corrente de Responsabilidade na Prática",
    },
    summary: {
      en: "Chain of Responsibility walkthrough, exclusive and sequential variants.",
      pt: "Passo a passo do padrão Chain of Responsibility, variantes exclusiva e sequencial.",
    },
    links: {
      video: "https://www.youtube.com/watch?v=fW8NvmkgNlA",
      repo: "https://github.com/vzsoares/corrente-de-responsabilidade",
    },
  },
  {
    slug: "arrumando-o-pc-do-tio",
    date: "2024-07-29",
    event: "Oficina de verão PodCodar",
    title: {
      en: "Arrumando o pc do tio",
      pt: "Arrumando o pc do tio",
    },
    summary: {
      en: "Summer workshop on PC repair, hands-on with hardware.",
      pt: "Oficina de verão de conserto de PC, mão na massa com hardware.",
    },
    links: {
      video: "https://www.youtube.com/watch?v=IciRZKxuWaQ",
    },
  },
  {
    slug: "inversao-de-dependencia",
    date: "2024-06-20",
    event: "Café com Código · PodCodar",
    title: { en: "Inversão de Dependência na Prática", pt: "Inversão de Dependência na Prática" },
    summary: {
      en: "Dependency Inversion design pattern in practice.",
      pt: "O padrão de projeto Inversão de Dependência na prática.",
    },
    links: {
      video: "https://youtu.be/QjUPhLq94ng",
      repo: "https://github.com/vzsoares/Inversao-de-Dependencia",
    },
  },
];

export function getTalk(slug: string): Talk | undefined {
  return talks.find((talk) => talk.slug === slug);
}
