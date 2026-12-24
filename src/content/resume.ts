/** Resume-only copy; roles, skills, certifications, education and languages come from experience.ts. */
export const resume = {
  title: { en: "Full-Stack Developer", pt: "Desenvolvedor Full-Stack" },
  documentTitle: { en: "Vinicius Zenha, Resume", pt: "Vinicius Zenha, Currículo" },
  phone: { label: "+55 31 99203-7581", href: "tel:+5531992037581" },
  b2b: {
    en: "Open to B2B contracts (ZenhaLab, Brazil)",
    pt: "Aberto a contratos PJ (ZenhaLab, CNPJ ativo)",
  },
  location: { en: "Belo Horizonte, Brazil · Remote", pt: "Belo Horizonte, Brasil · Remoto" },
  portfolio: { en: "Portfolio", pt: "Portfólio" },
  headings: {
    summary: { en: "Summary", pt: "Resumo" },
    experience: { en: "Experience", pt: "Experiência" },
    projects: { en: "Projects", pt: "Projetos" },
    skills: { en: "Skills", pt: "Habilidades" },
    certifications: { en: "Certifications", pt: "Certificações" },
    education: { en: "Education", pt: "Formação" },
    languages: { en: "Languages", pt: "Idiomas" },
  },
  summary: {
    en: "Full-stack developer with 4+ years shipping production software at a startup that sells affordable housing online. I own the company's AWS infrastructure as code in Terraform, build serverless, event-driven backends in TypeScript and Python, and led a cost sweep that cut the AWS bill by ~80%. AWS Certified Cloud Practitioner, AI Practitioner and AI Business Strategist; volunteer mentor at PodCodar and speaker at Python Sudeste 2025.",
    pt: "Desenvolvedor full-stack com 4+ anos entregando software em produção numa startup que vende habitação popular online. Sou responsável pela infraestrutura AWS da empresa como código em Terraform, construo backends serverless e orientados a eventos em TypeScript e Python, e liderei uma varredura de custos que cortou a conta AWS em ~80%. AWS Certified Cloud Practitioner, AI Practitioner e AI Business Strategist; mentor voluntário na PodCodar e palestrante na Python Sudeste 2025.",
  },
  projects: [
    {
      name: "Shortener",
      url: {
        en: "me.zenhalab.com/en/projects/shortener",
        pt: "me.zenhalab.com/pt/projects/shortener",
      },
      line: {
        en: "URL shortener on the AWS free tier: Go on Lambda, DynamoDB with TTL, CloudFront with two origins, Terraform and GitHub Actions. Ran for about $0.20/month.",
        pt: "Encurtador de URLs no free tier da AWS: Go na Lambda, DynamoDB com TTL, CloudFront com duas origens, Terraform e GitHub Actions. Custou cerca de US$ 0,20/mês.",
      },
    },
    {
      name: "Lambda Kitchen",
      url: {
        en: "github.com/vzsoares/lambda-kitchen",
        pt: "github.com/vzsoares/lambda-kitchen",
      },
      line: {
        en: "AWS Lambda recipes in Go, Python and TypeScript, deployed with SAM, Serverless Framework, AWS CLI and Terraform.",
        pt: "Receitas de AWS Lambda em Go, Python e TypeScript, publicadas com SAM, Serverless Framework, AWS CLI e Terraform.",
      },
    },
  ],
};
