import type { Localized } from "@/i18n/config";

export type Role = {
  title: Localized;
  start: string;
  end?: string;
  kind: Localized;
  bullets: Localized<string[]>;
  /** Shown on the site but left off the resume, which has to fit one page. */
  siteBullets?: Localized<string[]>;
  skills: string[];
};

export type Company = {
  name: string;
  url?: string;
  location: Localized;
  roles: Role[];
};

export const experience: Company[] = [
  {
    name: "Approva",
    location: { en: "Remote, Brazil", pt: "Remoto, Brasil" },
    roles: [
      {
        title: { en: "Full-stack Developer", pt: "Desenvolvedor Full-stack" },
        start: "2023-08",
        kind: { en: "Full-time", pt: "Tempo integral" },
        bullets: {
          en: [
            "Led an AWS cost-optimization effort that cut the monthly bill by ~80%, from ~$5k to ~$1k: rightsizing EC2, RDS and EBS IOPS, S3 and CloudWatch retention, upgrades off legacy Lambda, RDS and ECS versions, and incremental parsing in Glue jobs.",
            "Own the company's infrastructure as code: Terraform across ECS on Graviton, Lambda, API Gateway, SQS, S3 and CloudFront, deployed through Bitbucket Pipelines.",
            "Design backend services and APIs (auth, integrations, business logic) on a serverless, event-driven architecture with Fastify and FastAPI, typed end to end with TypeScript and Zod.",
            "Built and operate Nexa, Approva's production conversational-AI platform (OpenAI Agents SDK, TypeScript) that recovers abandoned credit applications over WhatsApp and a web widget, with tracing and log correlation in CloudWatch and OpenTelemetry.",
            "Maintain the multi-tenant front ends: the marketplace, credit-analysis forms, dashboards and the React Native app.",
          ],
          pt: [
            "Liderei uma frente de otimização de custos na AWS que cortou a conta mensal em ~80%, de ~US$ 5 mil para ~US$ 1 mil: rightsizing de EC2, RDS e IOPS de EBS, retenção no S3 e no CloudWatch, saída de versões legadas de Lambda, RDS e ECS, e parsing incremental em jobs do Glue.",
            "Sou responsável pela infraestrutura como código da empresa: Terraform em ECS com Graviton, Lambda, API Gateway, SQS, S3 e CloudFront, com deploy pelo Bitbucket Pipelines.",
            "Projeto serviços e APIs de backend (autenticação, integrações, regras de negócio) em arquitetura serverless orientada a eventos com Fastify e FastAPI, tipados de ponta a ponta com TypeScript e Zod.",
            "Construí e opero a Nexa, plataforma de IA conversacional da Approva em produção (OpenAI Agents SDK, TypeScript) que recupera análises de crédito abandonadas via WhatsApp e widget web, com tracing e correlação de logs no CloudWatch e OpenTelemetry.",
            "Mantenho os front-ends multi-tenant: o marketplace, os formulários de análise de crédito, dashboards e o app React Native.",
          ],
        },
        siteBullets: {
          en: [
            "Replaced Datadog with CloudWatch alarms across the platform, cutting monitoring cost from about $450 to under $5 a month.",
            "Architected and provisioned the infrastructure for Task-flow, an internal Django + Playwright RPA service.",
          ],
          pt: [
            "Substituí o Datadog por alarmes do CloudWatch em toda a plataforma, cortando o custo de monitoramento de cerca de US$ 450 para menos de US$ 5 por mês.",
            "Arquitetei e provisionei a infraestrutura do Task-flow, um serviço interno de RPA em Django + Playwright.",
          ],
        },
        skills: [
          "AWS",
          "Terraform",
          "TypeScript",
          "Fastify",
          "FastAPI",
          "Lambda",
          "ECS",
          "SQS",
          "CloudWatch",
          "Datadog",
          "OpenTelemetry",
        ],
      },
      {
        title: { en: "Frontend Developer", pt: "Desenvolvedor Frontend" },
        start: "2022-08",
        end: "2023-08",
        kind: { en: "Full-time", pt: "Tempo integral" },
        bullets: {
          en: [
            "Built the real-estate marketplace for low-income buyers, with usability and performance first.",
            "Built a long, curated multi-step credit-analysis form that became one of the platform's most complex modules.",
            "Built the React Native app agents use to manage leads and listings, plus email pages and internal dashboards.",
          ],
          pt: [
            "Construí o marketplace imobiliário voltado a compradores de baixa renda, com usabilidade e performance em primeiro lugar.",
            "Construí um formulário longo e curado de análise de crédito em várias etapas, que virou um dos módulos mais complexos da plataforma.",
            "Construí o app React Native que os corretores usam para gerenciar leads e imóveis, além de páginas de e-mail e dashboards internos.",
          ],
        },
        skills: [
          "Next.js",
          "React",
          "React Native",
          "TypeScript",
          "Tailwind",
          "Redux",
          "Cypress",
          "Jest",
        ],
      },
    ],
  },
  {
    name: "PodCodar",
    location: { en: "Remote, Brazil", pt: "Remoto, Brasil" },
    roles: [
      {
        title: { en: "Community Volunteer", pt: "Voluntário na comunidade" },
        start: "2022-08",
        kind: { en: "Part-time", pt: "Meio período" },
        bullets: {
          en: [
            "Mentor aspiring front-end developers through code reviews, study guidance and one-on-ones.",
            "Give recorded talks and live-coding sessions: Terraform from zero, hands-on Terraform, Dependency Inversion and Chain of Responsibility.",
            "Write study material and posts that break complex topics down.",
          ],
          pt: [
            "Mentoro pessoas que estão começando no front-end com code reviews, orientação de estudos e conversas individuais.",
            "Apresento palestras gravadas e sessões de live coding: Terraform do zero, Terraform mão na massa, Inversão de Dependência e Corrente de Responsabilidade.",
            "Escrevo materiais de estudo e posts que destrincham temas complexos.",
          ],
        },
        skills: ["Mentoring", "Public speaking", "Terraform", "Design patterns"],
      },
      {
        title: { en: "Apprentice", pt: "Aprendiz" },
        start: "2021-11",
        end: "2022-08",
        kind: { en: "Full-time", pt: "Tempo integral" },
        bullets: {
          en: [
            "Intensive front-end track guided by experienced engineers: a mug marketplace, the community web app and a task manager.",
          ],
          pt: [
            "Trilha intensiva de front-end guiada por engenheiros experientes: um marketplace de canecas, o app da comunidade e um gerenciador de tarefas.",
          ],
        },
        skills: ["React", "TypeScript", "Next.js", "Tailwind"],
      },
    ],
  },
  {
    name: "BHTrodas",
    location: { en: "Belo Horizonte, Brazil", pt: "Belo Horizonte, Brasil" },
    roles: [
      {
        title: { en: "Tire Technician", pt: "Técnico em pneus" },
        start: "2017-09",
        end: "2022-03",
        kind: { en: "Full-time", pt: "Tempo integral" },
        bullets: {
          en: ["Learned to code while working here full time, before my first developer job."],
          pt: [
            "Aprendi a programar enquanto trabalhava aqui em tempo integral, antes do primeiro emprego como dev.",
          ],
        },
        skills: [],
      },
    ],
  },
];

export const skills: { group: Localized; items: string[] }[] = [
  {
    group: { en: "Cloud & infrastructure", pt: "Nuvem e infraestrutura" },
    items: [
      "AWS (Lambda, ECS, API Gateway, SQS, S3, CloudFront, DynamoDB, RDS, Step Functions)",
      "Terraform",
      "Docker",
      "GitHub Actions",
      "Bitbucket Pipelines",
    ],
  },
  {
    group: { en: "Backend", pt: "Backend" },
    items: ["TypeScript", "Node.js", "Bun", "Fastify", "Python", "FastAPI", "Go", "Zod"],
  },
  {
    group: { en: "Data & observability", pt: "Dados e observabilidade" },
    items: [
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "DynamoDB",
      "CloudWatch",
      "Datadog",
      "OpenTelemetry",
    ],
  },
  {
    group: { en: "Front end", pt: "Front-end" },
    items: ["React", "Next.js", "React Native", "Tailwind CSS", "Playwright", "Jest", "Vitest"],
  },
];

export const certifications: { name: string; issuer: string; date: string }[] = [
  { name: "AWS Certified AI Business Strategist", issuer: "AWS", date: "2026-12" },
  { name: "AWS Certified Solutions Architect – Associate", issuer: "AWS", date: "2026-11" },
  { name: "AWS Certified AI Practitioner", issuer: "AWS", date: "2026-02" },
  { name: "AWS Certified Cloud Practitioner", issuer: "AWS", date: "2025-12" },
  { name: "EF SET English Certificate, C1 Advanced", issuer: "EF SET", date: "2025-07" },
  { name: "CS50: Introduction to Computer Science", issuer: "Harvard", date: "2022-12" },
];

export const education: { degree: Localized; school: string; status: Localized }[] = [
  {
    degree: { en: "Bachelor's, Software Engineering", pt: "Bacharelado, Engenharia de Software" },
    school: "Estácio",
    status: { en: "In progress", pt: "Em andamento" },
  },
];

export const languages: { name: Localized; level: Localized }[] = [
  { name: { en: "Portuguese", pt: "Português" }, level: { en: "Native", pt: "Nativo" } },
  {
    name: { en: "English", pt: "Inglês" },
    level: { en: "C1 Advanced (EF SET)", pt: "C1 Avançado (EF SET)" },
  },
  { name: { en: "Spanish", pt: "Espanhol" }, level: { en: "Intermediate", pt: "Intermediário" } },
];

export const talks: { title: Localized; event: string; date: string; href?: string }[] = [
  {
    title: {
      en: "Lightning talk: burnout in tech and why community matters",
      pt: "Lightning talk: burnout na tecnologia e a importância da comunidade",
    },
    event: "Python Sudeste 2025",
    date: "2025",
  },
  {
    title: { en: "Mão na massa Terraform", pt: "Mão na massa Terraform" },
    event: "PodCodar, Café com Código",
    date: "2025-06",
  },
  {
    title: { en: "Introdução ao Terraform", pt: "Introdução ao Terraform" },
    event: "PodCodar",
    date: "2024-09",
    href: "https://www.youtube.com/watch?v=excc_O1catU",
  },
  {
    title: {
      en: "Corrente de Responsabilidade na Prática",
      pt: "Corrente de Responsabilidade na Prática",
    },
    event: "PodCodar",
    date: "2024-08",
    href: "https://www.youtube.com/watch?v=fW8NvmkgNlA",
  },
  {
    title: { en: "Inversão de Dependência na Prática", pt: "Inversão de Dependência na Prática" },
    event: "PodCodar, Café com Código",
    date: "2024-06",
    href: "https://youtu.be/QjUPhLq94ng",
  },
];
