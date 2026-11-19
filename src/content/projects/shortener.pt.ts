import type { DocBody } from "../types";

export const shortenerPt: DocBody = {
  title: "Shortener",
  lead: "Um encurtador de URLs feito para caber no free tier da AWS: duas Lambdas em Go atrás do API Gateway, uma tabela DynamoDB que expira as próprias linhas e um front estático no S3 com CloudFront, tudo provisionado com Terraform e publicado pelo GitHub Actions.",
  facts: [
    { label: "Ano", value: "2024 → 2025" },
    { label: "Papel", value: "Design, código, infra" },
    { label: "Status", value: "Desativado, v1.4.1" },
    { label: "Custo", value: "~US$ 0,20 / mês enquanto esteve no ar" },
  ],
  sections: [
    {
      id: "overview",
      title: "Visão geral",
      blocks: [
        {
          kind: "p",
          text: "Construí o Shortener para responder uma pergunta: quanto de produção dá para ter com zero dólares? Um link curto precisa resolver rápido, de qualquer lugar, para sempre, sem servidor para manter. Esse formato combina quase perfeitamente com serverless, então o projeto virou um exercício de usar bem serviços gerenciados em vez de escrever muito código.",
        },
        {
          kind: "p",
          text: "Ele é dividido em um **engine** reutilizável (um pequeno serviço chave-valor protegido por chave de API) e uma **public-api** que serve de backend para o front web. Qualquer ferramenta interna pode criar links pelo engine; o site público só conversa com o próprio BFF.",
        },
        { kind: "h3", text: "Destaques" },
        {
          kind: "list",
          items: [
            "**Pago por requisição, de ponta a ponta.** Lambda, HTTP API, DynamoDB on-demand e CloudFront: nenhum custo parado, nada para escalar na mão.",
            "**As linhas expiram sozinhas.** Links públicos levam um `Ttl` de 30 dias; o TTL do DynamoDB apaga de graça, sem cron.",
            "**Um domínio, duas origens.** O CloudFront serve o front do S3 e manda os paths `p-*` para a API, então o link curto continua curto.",
            "**O mesmo binário local e na Lambda.** Os handlers são `net/http` puro; um adaptador transforma eventos do API Gateway em requisições.",
            "**Reproduzível.** Todo recurso é Terraform, separado em ambientes dev e prod, publicado pelo GitHub Actions a cada push.",
          ],
        },
      ],
    },
    {
      id: "architecture",
      title: "Arquitetura",
      blocks: [
        {
          kind: "diagram",
          id: "shortener-architecture",
          caption: "Caminhos das requisições pela borda, pela API e pela camada de dados.",
        },
        {
          kind: "p",
          text: "O CloudFront é a única porta de entrada pública. O comportamento padrão serve o front estático do S3 com a política gerenciada `CachingOptimized`. Um comportamento ordenado para `p-*` encaminha para a HTTP API com origin path `/shortener/v1/public-api/url`, então um link curto como `/p-a1B2c` cai no handler de redirect sem um segundo domínio.",
        },
        {
          kind: "p",
          text: "As duas Lambdas dividem uma HTTP API. O endpoint padrão `execute-api` fica desligado, então só se entra pelo domínio customizado e pelo CloudFront.",
        },
      ],
    },
    {
      id: "request-flow",
      title: "Fluxo de requisição",
      blocks: [
        { kind: "diagram", id: "shortener-redirect", caption: "Resolvendo um link curto." },
        {
          kind: "p",
          text: "Os redirects respondem `307` com `Cache-Control: no-store`. O CloudFront respeita, então um link expirado ou apagado para de funcionar na hora, em vez de sobreviver uma hora num cache de borda.",
        },
        {
          kind: "p",
          text: "Criar um link faz o caminho inverso: o BFF gera uma chave de 5 caracteres a partir de um alfabeto de 75 caracteres seguros para URI (cerca de 2,4 bilhões de combinações), pergunta ao engine se ela existe e tenta até três vezes, com um caractere a mais a cada tentativa, antes de gravar.",
        },
      ],
    },
    {
      id: "code-structure",
      title: "Estrutura do código",
      blocks: [
        {
          kind: "p",
          text: "Um monorepo Nx com um Go workspace. Cada app guarda o próprio Terraform ao lado do código; a infraestrutura compartilhada fica em `infra/`.",
        },
        {
          kind: "code",
          lang: "text",
          file: "shortener/",
          code: `apps/
  engine/        serviço central de URLs (Go)
    domain/      regras de validação
    store/       store no DynamoDB
    handlers/    handlers net/http + middleware de chave de API
    infra/       a própria Lambda, como módulo Terraform
  public-api/    BFF do front web (Go)
  front/         páginas Go html/template + Tailwind, geradas como HTML estático
libs/utils/      cache do SSM, erros, helpers HTTP
infra/
  modules/lambda/            Lambda reutilizável + artefato no S3 + permissão
  services/                  urls-table, gateway, cloudfront, front-bucket, iam
  environments/{dev,prod}/   um módulo raiz por estágio
.github/workflows/deploy.yaml`,
        },
      ],
    },
    {
      id: "data-model",
      title: "Modelo de dados",
      blocks: [
        {
          kind: "p",
          text: "Uma tabela, um padrão de acesso: buscar pela chave. Cobrança on-demand porque o tráfego é pequeno e irregular; TTL porque links públicos são descartáveis; `prevent_destroy` porque perder a tabela quebra todos os links já compartilhados.",
        },
        {
          kind: "resource",
          n: 1,
          title: "Tabela de URLs",
          file: "infra/services/urls-table/main.tf",
          lang: "hcl",
          code: `resource "aws_dynamodb_table" "urls-table" {
  name         = var.dynamodb_table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "Rash"

  attribute {
    name = "Rash"
    type = "S"
  }

  ttl {
    attribute_name = "Ttl"
    enabled        = true
  }

  lifecycle {
    prevent_destroy = true
  }
}`,
          why: [
            "`PAY_PER_REQUEST`: sem planejamento de capacidade, e um mês parado custa só o armazenamento.",
            "O TTL apaga linhas expiradas em segundo plano sem consumir capacidade de escrita.",
            "`prevent_destroy` faz um `terraform destroy` descuidado falhar em vez de apagar dados.",
          ],
        },
        {
          kind: "resource",
          n: 2,
          title: "Upsert com contador de versão",
          file: "apps/engine/store/url.go",
          lang: "go",
          code: `update := expression.Set(expression.Name("Destination"), expression.Value(url.Destination))
update.Add(expression.Name("Version"), expression.Value(1))
update.Set(expression.Name("CreatedAt"),
  expression.IfNotExists(expression.Name("CreatedAt"), expression.Value(url.CreatedAt)),
)
update.Set(expression.Name("UpdatedAt"), expression.Value(url.UpdatedAt))
update.Set(expression.Name("Ttl"), expression.Value(url.Ttl))`,
          why: [
            "Um único `UpdateItem` cria e atualiza, sem ida e volta de leitura e escrita.",
            "`if_not_exists` preserva o `CreatedAt` original; `ADD` incrementa `Version` de forma atômica no servidor.",
          ],
        },
      ],
    },
    {
      id: "compute",
      title: "Computação",
      blocks: [
        {
          kind: "p",
          text: "As duas funções são binários Go no runtime `provided.al2` com 128 MB de memória. Go inicia rápido e ocupa pouco, o que importa quando cada invocação é cobrada por milissegundo e o cold start aparece para o usuário.",
        },
        {
          kind: "resource",
          n: 3,
          title: "Módulo de Lambda reutilizável",
          file: "infra/modules/lambda/lambda.tf",
          lang: "hcl",
          code: `resource "aws_lambda_function" "lambda" {
  function_name = local.function_name
  role          = var.lambda_iam_arn
  handler       = "bootstrap"

  source_code_hash  = filebase64sha256(local.full_file_path)
  s3_bucket         = local.s3_bucket
  s3_key            = local.s3_key
  s3_object_version = aws_s3_object.lambda_package.version_id

  runtime     = "provided.al2"
  memory_size = "128"
  timeout     = 30
  publish     = true
}`,
          why: [
            "Os artefatos vão para um bucket S3 versionado, então cada deploy aponta para uma versão de objeto.",
            "`source_code_hash` faz o Terraform republicar só quando o binário de fato mudou.",
            "O módulo também cria a permissão do API Gateway, então adicionar uma função é um bloco de módulo.",
          ],
        },
        {
          kind: "p",
          text: "Os handlers usam o roteador da biblioteca padrão. Na Lambda, o `aws-lambda-go-api-proxy` adapta o evento do API Gateway em um `http.Request`; localmente o mesmo mux roda como servidor comum contra o DynamoDB Local no Docker, que é onde os testes de integração batem.",
        },
      ],
    },
    {
      id: "security",
      title: "Segurança",
      blocks: [
        {
          kind: "list",
          items: [
            "**O engine é privado por convenção e por chave.** Toda rota passa por um middleware de `X-Api-Key`; a chave fica no SSM Parameter Store em `/<stage>/API_KEY_A4` e é cacheada por container depois da primeira leitura.",
            "**Uma role IAM por estágio**, com acesso ao DynamoDB limitado ao ARN da tabela de URLs.",
            "**TLS em tudo:** certificado ACM, `redirect-to-https` em todos os comportamentos, mínimo `TLSv1.2_2021`.",
            "**Sem endpoint direto da API:** `disable_execute_api_endpoint = true` obriga o tráfego a passar pelo domínio customizado.",
          ],
        },
        {
          kind: "callout",
          label: "O que eu apertaria em seguida",
          text: "Reduzir a política da tabela de `dynamodb:*` para `GetItem`, `UpdateItem` e `DeleteItem`; limitar as leituras do SSM ao path do estágio em vez da política gerenciada de leitura; e trocar as chaves de longa duração do GitHub Actions por uma role OIDC.",
        },
      ],
    },
    {
      id: "ci-cd",
      title: "CI/CD",
      blocks: [
        {
          kind: "p",
          text: "Um push na branch `prod` roda um job do GitHub Actions dentro de uma imagem de CI pré-montada. O Nx calcula o que mudou desde a tag anterior, builda só esses projetos, publica o front e então `make deploy` roda `terraform init` e `apply` para o estágio.",
        },
        {
          kind: "code",
          lang: "yaml",
          file: ".github/workflows/deploy.yaml",
          code: `on:
  push:
    branches: ["prod"]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    container: public.ecr.aws/<registry>/zenhalab-ci-runner-prod:1
    environment: \${{ github.ref_name == 'prod' && 'prod' || 'dev' }}
    steps:
      - uses: actions/checkout@v4
      - name: Deploy
        run: |
          LAST_TAG=$(git rev-list --tags --max-count=1 --skip=1)
          export NX_BASE="\${LAST_TAG:=origin/prod}"
          yarn install --frozen-lockfile --ignore-scripts
          yarn run -- nx run shortener:deploy --configuration=\${{ vars.STAGE }}`,
        },
        {
          kind: "p",
          text: "Os commits seguem Conventional Commits (garantido por commitlint e Husky), e cada release gera o changelog, então todo deploy corresponde a uma versão com tag.",
        },
      ],
    },
    {
      id: "cost",
      title: "Análise de custo",
      blocks: [
        {
          kind: "p",
          text: "Um exemplo calculado com **100.000 redirects e 1.000 links novos por mês**, com preços on-demand de lista em us-east-1 e sem nenhum free tier. Um redirect custa duas requisições no API Gateway e duas invocações de Lambda (BFF, depois engine), mais uma leitura eventualmente consistente. O tempo de Lambda assume média de 50 ms com 128 MB.",
        },
        {
          kind: "table",
          head: ["Serviço", "Uso / mês", "Preço unitário", "Custo"],
          rows: [
            ["API Gateway (HTTP API)", "~203 mil requisições", "US$ 1,00 / milhão", "US$ 0,20"],
            ["Requisições de Lambda", "~203 mil invocações", "US$ 0,20 / milhão", "US$ 0,04"],
            ["Computação de Lambda", "~1.270 GB-s", "US$ 0,0000166667 / GB-s", "US$ 0,02"],
            ["Leituras no DynamoDB", "~51 mil RRU", "US$ 0,125 / milhão de RRU", "< US$ 0,01"],
            ["Escritas no DynamoDB", "1 mil WRU", "US$ 0,625 / milhão de WRU", "< US$ 0,01"],
            ["CloudFront", "~100 mil requisições HTTPS", "US$ 0,01 / 10 mil", "US$ 0,10"],
            ["Parâmetros padrão do SSM", "cacheados por container", "grátis", "US$ 0,00"],
            ["**Total, sem free tier**", "", "", "**≈ US$ 0,37**"],
          ],
          caption:
            "Preços das páginas públicas da AWS para us-east-1. O armazenamento é de poucos MB e arredonda para zero.",
        },
        {
          kind: "p",
          text: "Com os free tiers permanentes (1 milhão de requisições de Lambda, 25 GB de armazenamento no DynamoDB, 10 milhões de requisições e 1 TB de saída no CloudFront), a conta real é a linha do API Gateway depois que o free tier de 12 meses acaba: cerca de **US$ 0,20 por mês** enquanto esteve no ar. O certificado ACM é grátis; a zona do Route 53 é compartilhada com o resto do zenhalab.com.",
        },
        {
          kind: "callout",
          label: "O trade-off que eu revisitaria",
          text: "O BFF chama o engine por HTTPS passando pelo mesmo API Gateway, o que dobra requisições e invocações por redirect. Isso mantém o engine como um serviço limpo e reutilizável. Nessa escala o custo é de centavos; passando de alguns milhões de redirects por mês eu invocaria o engine direto ou compartilharia o store como biblioteca, e adicionaria `attribute_not_exists(Rash)` para tornar atômica a checagem de colisão.",
        },
      ],
    },
  ],
};
