import type { Article } from "../types";

const retention = `resource "aws_cloudwatch_log_group" "api" {
  name              = "/ecs/api"
  retention_in_days = 30 # the default is "never expire"
}`;

const lifecycle = `resource "aws_s3_bucket_lifecycle_configuration" "exports" {
  bucket = aws_s3_bucket.exports.id

  rule {
    id     = "age-out"
    status = "Enabled"
    filter {}

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }
    expiration {
      days = 365
    }
  }
}`;

export const awsBill80: Article = {
  slug: "cutting-an-aws-bill-by-80-percent",
  date: "2026-11-09",
  draft: false,
  cover: { glyph: "-80%", seed: 5, hue: "accent" },
  tags: ["AWS", "FinOps", "Terraform"],
  title: {
    en: "Cutting an AWS bill by 80% without re-architecting anything",
    pt: "Cortando 80% de uma conta AWS sem re-arquitetar nada",
  },
  summary: {
    en: "In 2025 our monthly AWS bill went from about $5,000 to about $1,000. No migration, no rewrite: just the defaults that quietly cost money, found and fixed one by one.",
    pt: "Em 2025 nossa conta AWS mensal foi de cerca de US$ 5 mil para cerca de US$ 1 mil. Sem migração, sem reescrita: só os padrões que custam dinheiro em silêncio, achados e corrigidos um a um.",
  },
  body: {
    en: [
      {
        id: "the-number",
        title: "The number",
        blocks: [
          {
            kind: "p",
            text: "At Approva our AWS bill sat around **$5,000 a month**. After a cost sweep I led in 2025 it sits around **$1,000**: about 80% less, or $48k a year, with the same workloads running. Nothing was re-platformed. Most of the savings came from defaults that are reasonable on day one and expensive by year three.",
          },
          {
            kind: "p",
            text: "This is the playbook, lever by lever, with why each default costs money. The figures are rounded and the account is one company's, so treat the shape as the lesson, not the exact ratio.",
          },
          { kind: "diagram", id: "aws-bill-levers", caption: "Five levers, no re-architecture." },
        ],
      },
      {
        id: "rightsizing",
        title: "1. Rightsize to what the workload does",
        blocks: [
          {
            kind: "p",
            text: "Instances get sized for the launch, the load test or the incident, and then nobody comes back. We resized **EC2** and **RDS** instances to match measured utilization, and we tuned **provisioned EBS IOPS** to the I/O the volumes actually did.",
          },
          {
            kind: "p",
            text: "IOPS is the sneaky one: provisioned IOPS are billed per IOPS-month whether you use them or not, and gp3 already includes a 3,000 IOPS baseline. A volume provisioned for a peak that never comes pays for it every hour.",
          },
        ],
      },
      {
        id: "retention",
        title: "2. Stop keeping everything forever",
        blocks: [
          {
            kind: "p",
            text: "CloudWatch log groups default to **never expire**, and S3 keeps every object in the class you wrote it to. Both grow quietly, and both are fixed with a few lines of Terraform:",
          },
          { kind: "code", lang: "hcl", file: "logs.tf (example)", code: retention },
          { kind: "code", lang: "hcl", file: "s3.tf (example)", code: lifecycle },
          {
            kind: "p",
            text: "The values are the decision, and they belong to the people who read the data. The point is that a value exists at all, written in code, instead of an implicit forever.",
          },
        ],
      },
      {
        id: "legacy-versions",
        title: "3. Get off legacy versions",
        blocks: [
          {
            kind: "p",
            text: "Old versions are a cost, not just a risk. RDS bills **Extended Support** per vCPU-hour once a major engine version leaves standard support, which can make an old database cost more than the instance itself. We moved Lambda runtimes, RDS engines and ECS platforms to current versions, which removed those charges and the rest of the version debt with them.",
          },
        ],
      },
      {
        id: "etl",
        title: "4. Process only what changed",
        blocks: [
          {
            kind: "p",
            text: "Some AWS Glue jobs re-read the whole bucket on every run. That's fine while the bucket is small; it bills more every month as the bucket grows. Reworking them to parse **incrementally**, only the objects that arrived since the last run, cut both the Glue compute and the S3 request costs.",
          },
        ],
      },
      {
        id: "cleanup",
        title: "5. Delete what nobody uses",
        blocks: [
          {
            kind: "p",
            text: "Every account collects orphans: unattached volumes, old snapshots, idle resources from a test that ended. Each is small; together they're a line item. We audited and removed them.",
          },
        ],
      },
      {
        id: "summary",
        title: "The pattern",
        blocks: [
          {
            kind: "table",
            head: ["Lever", "The default that costs money", "Fix"],
            rows: [
              [
                "Rightsizing",
                "Sized for the peak, paid every hour",
                "EC2, RDS and EBS IOPS sized to measured use",
              ],
              [
                "Retention",
                "Logs never expire, objects never age",
                "Log retention and S3 lifecycle rules in Terraform",
              ],
              ["Versions", "Extended Support surcharges", "Current Lambda, RDS and ECS versions"],
              ["ETL", "Full re-read on every run", "Incremental parsing in Glue"],
              ["Cleanup", "Orphans nobody owns", "Audit and delete"],
            ],
          },
          {
            kind: "callout",
            label: "Make it stick",
            text: "Fixes made in the console drift back. Because the infrastructure is Terraform, every one of these changes is a reviewed diff that stays fixed, and the next resource starts from the cheaper default.",
          },
        ],
      },
    ],
    pt: [
      {
        id: "the-number",
        title: "O número",
        blocks: [
          {
            kind: "p",
            text: "Na Approva nossa conta AWS ficava em torno de **US$ 5 mil por mês**. Depois de uma varredura de custos que liderei em 2025 ela fica em torno de **US$ 1 mil**: cerca de 80% a menos, ou US$ 48 mil por ano, com as mesmas cargas rodando. Nada foi migrado de plataforma. A maior parte da economia veio de padrões que são razoáveis no primeiro dia e caros no terceiro ano.",
          },
          {
            kind: "p",
            text: "Este é o roteiro, alavanca por alavanca, com o motivo de cada padrão custar dinheiro. Os números são arredondados e a conta é de uma empresa só, então leve o formato como lição, não a proporção exata.",
          },
          {
            kind: "diagram",
            id: "aws-bill-levers",
            caption: "Cinco alavancas, nenhuma re-arquitetura.",
          },
        ],
      },
      {
        id: "rightsizing",
        title: "1. Dimensione pelo que a carga faz",
        blocks: [
          {
            kind: "p",
            text: "Instâncias são dimensionadas para o lançamento, para o teste de carga ou para o incidente, e depois ninguém volta. Redimensionamos instâncias **EC2** e **RDS** de acordo com a utilização medida, e ajustamos os **IOPS provisionados do EBS** ao I/O que os volumes realmente faziam.",
          },
          {
            kind: "p",
            text: "IOPS é o traiçoeiro: IOPS provisionados são cobrados por IOPS-mês, usados ou não, e o gp3 já inclui uma base de 3.000 IOPS. Um volume provisionado para um pico que nunca vem paga por ele toda hora.",
          },
        ],
      },
      {
        id: "retention",
        title: "2. Pare de guardar tudo para sempre",
        blocks: [
          {
            kind: "p",
            text: "Log groups do CloudWatch vêm por padrão com **nunca expirar**, e o S3 mantém cada objeto na classe em que foi gravado. Os dois crescem em silêncio, e os dois se resolvem com algumas linhas de Terraform:",
          },
          { kind: "code", lang: "hcl", file: "logs.tf (exemplo)", code: retention },
          { kind: "code", lang: "hcl", file: "s3.tf (exemplo)", code: lifecycle },
          {
            kind: "p",
            text: 'Os valores são a decisão, e pertencem a quem lê os dados. O ponto é existir um valor, escrito em código, em vez de um "para sempre" implícito.',
          },
        ],
      },
      {
        id: "legacy-versions",
        title: "3. Saia das versões legadas",
        blocks: [
          {
            kind: "p",
            text: "Versão antiga é custo, não só risco. O RDS cobra **Extended Support** por vCPU-hora quando uma versão principal do engine sai do suporte padrão, o que pode fazer um banco antigo custar mais que a própria instância. Levamos runtimes de Lambda, engines de RDS e plataformas de ECS para versões atuais, o que eliminou essas cobranças e, junto, o resto da dívida de versão.",
          },
        ],
      },
      {
        id: "etl",
        title: "4. Processe só o que mudou",
        blocks: [
          {
            kind: "p",
            text: "Alguns jobs do AWS Glue relíam o bucket inteiro a cada execução. Tudo bem enquanto o bucket é pequeno; a conta sobe todo mês conforme ele cresce. Refazê-los para processar de forma **incremental**, só os objetos que chegaram desde a última execução, cortou o custo de computação do Glue e o de requisições no S3.",
          },
        ],
      },
      {
        id: "cleanup",
        title: "5. Apague o que ninguém usa",
        blocks: [
          {
            kind: "p",
            text: "Toda conta acumula órfãos: volumes soltos, snapshots antigos, recursos parados de um teste que acabou. Cada um é pequeno; juntos viram uma linha da fatura. Auditamos e removemos.",
          },
        ],
      },
      {
        id: "summary",
        title: "O padrão",
        blocks: [
          {
            kind: "table",
            head: ["Alavanca", "O padrão que custa dinheiro", "Correção"],
            rows: [
              [
                "Rightsizing",
                "Dimensionado para o pico, pago toda hora",
                "EC2, RDS e IOPS de EBS pelo uso medido",
              ],
              [
                "Retenção",
                "Logs não expiram, objetos não envelhecem",
                "Retenção de logs e lifecycle no S3 em Terraform",
              ],
              ["Versões", "Cobranças de Extended Support", "Versões atuais de Lambda, RDS e ECS"],
              ["ETL", "Releitura completa a cada execução", "Processamento incremental no Glue"],
              ["Limpeza", "Órfãos sem dono", "Auditar e apagar"],
            ],
          },
          {
            kind: "callout",
            label: "Para não voltar",
            text: "Correções feitas no console voltam com o tempo. Como a infraestrutura é Terraform, cada uma dessas mudanças é um diff revisado que continua corrigido, e o próximo recurso já nasce com o padrão mais barato.",
          },
        ],
      },
    ],
  },
};
