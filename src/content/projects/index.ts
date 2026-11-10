import type { Project } from "../types";
import { shortenerEn } from "./shortener.en";
import { shortenerPt } from "./shortener.pt";

export const projects: Project[] = [
  {
    slug: "shortener",
    name: "Shortener",
    year: "2024",
    repo: "https://github.com/vzsoares/shortener",
    live: "https://s.zenhalab.com",
    stack: ["Go", "Lambda", "DynamoDB", "CloudFront", "Terraform", "GitHub Actions"],
    cover: { glyph: "/p-", seed: 7, hue: "accent" },
    summary: {
      en: "A URL shortener built to fit the AWS free tier: Go on Lambda, DynamoDB with TTL, CloudFront routing two origins on one domain, Terraform for every resource. The docs cover each decision, what I'd tighten, and a cost analysis that lands at about $0.20 a month.",
      pt: "Um encurtador de URLs feito para caber no free tier da AWS: Go na Lambda, DynamoDB com TTL, CloudFront roteando duas origens num só domínio, Terraform para cada recurso. A documentação cobre cada decisão, o que eu apertaria e uma análise de custo que fecha em cerca de US$ 0,20 por mês.",
    },
    doc: { en: shortenerEn, pt: shortenerPt },
  },
  {
    slug: "lambda-kitchen",
    name: "Lambda Kitchen",
    year: "2023",
    repo: "https://github.com/vzsoares/lambda-kitchen",
    stack: ["Lambda", "Go", "Python", "TypeScript", "SAM", "Serverless Framework", "Terraform"],
    cover: { glyph: "λ", seed: 3, hue: "sand" },
    summary: {
      en: "The same AWS Lambda recipes in Go, Python and TypeScript, deployed four ways: SAM, the Serverless Framework, the AWS CLI and Terraform. A teaching repo I maintained for 17 months and presented live at PodCodar.",
      pt: "As mesmas receitas de AWS Lambda em Go, Python e TypeScript, publicadas de quatro jeitos: SAM, Serverless Framework, AWS CLI e Terraform. Um repositório didático que mantive por 17 meses e apresentei ao vivo na PodCodar.",
    },
  },
  {
    slug: "nextjs-ultimate-saas",
    name: "Next.js Ultimate SaaS",
    year: "2024",
    repo: "https://github.com/vzsoares/nextjs-ultimate-saas",
    stack: ["Next.js", "TypeScript", "Multi-tenancy", "CI/CD"],
    cover: { glyph: "n:1", seed: 11, hue: "steel" },
    summary: {
      en: "A SaaS proof of concept comparing two multi-tenancy models side by side: many customers sharing one machine versus one machine per customer, with the CI/CD to ship both.",
      pt: "Uma prova de conceito de SaaS que compara dois modelos de multi-tenancy lado a lado: vários clientes dividindo uma máquina contra uma máquina por cliente, com o CI/CD para entregar os dois.",
    },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export const documentedProjects = projects.filter((project) => project.doc !== undefined);
