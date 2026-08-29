# Date Rate ❤️

Um pequeno web app para criar **convites de encontro personalizados**. Você gera
um link único para uma pessoa; ela abre, aceita o convite (o botão **Não** foge e o
**Sim** cresce 😄), escolhe uma data/horário e um tipo de encontro, e confirma. Tudo
com uma identidade visual romântica, elegante e minimalista.

Um deploy serve **todas** as pessoas — cada convite vive no banco de dados e tem seu
próprio `slug` não-adivinhável:

```
https://date-rate.vercel.app/invite/ana-x7k2p
```

---

## Tecnologias

- **Next.js 16** (App Router) + **React 19** — Server Components para leitura,
  Server Actions para escrita
- **TypeScript**
- **Turso** (libSQL) como banco de dados
- **Drizzle ORM** + `@libsql/client`
- **Tailwind CSS v4**
- Deploy em **Vercel**

---

## Arquitetura

```
Browser
  │
  ▼
page.tsx (Server Component)  ── consulta o Turso (server-side) ──▶  Turso
  │  passa apenas os dados necessários
  ▼
*-client.tsx (Client Component)  ── interações (Sim/Não, seleção) ──▶  Server Action ──▶ Turso
```

- O `TURSO_AUTH_TOKEN` **nunca** vai para o browser — toda comunicação com o banco é
  server-side (`import "server-only"` protege o módulo do banco).
- Todas as mutações passam por **Server Actions** que **revalidam no servidor** se o
  horário e o tipo de encontro pertencem àquele convite e estão ativos.
- Slugs aleatórios e difíceis de adivinhar; nome e idioma **não** aparecem na URL.

### Estrutura de pastas

```
src/
├── app/
│   ├── invite/[slug]/
│   │   ├── page.tsx            # Etapa 1 — convite (server)
│   │   └── plan/page.tsx       # Etapa 2 — planejar (server)
│   ├── layout.tsx
│   ├── page.tsx               # home = formulário de setup do convite
│   ├── not-found.tsx
│   └── error.tsx
├── actions/                   # Server Actions (mutations)
│   ├── accept-invitation.ts
│   └── submit-date.ts
├── components/
│   ├── invitation/            # botão Sim que cresce / Não que foge (client)
│   ├── plan/                  # seleção de data e tipo (client)
│   └── ui/
├── db/
│   ├── index.ts               # conexão Drizzle (server-only)
│   └── schema.ts              # tabelas + relações
├── i18n/
│   ├── translations.ts        # pt-BR, en, it
│   └── get-translations.ts
└── lib/
    ├── dates.ts               # formatação de datas (timezone-safe)
    └── invitation.ts          # consultas + geração de slug
scripts/
├── migrate.ts                 # aplica as migrations (local e Turso)
├── seed.ts                    # cria o convite demo (Ana)
└── create-invitation.ts       # cria novos convites via CLI
```

### Banco de dados

| Tabela                | Descrição                                             |
| --------------------- | ----------------------------------------------------- |
| `invitations`         | cada convite (`slug` único, `recipientName`, `locale`, `status`, `isActive`, timestamps) |
| `date_types`          | opções de encontro por convite (1:N)                  |
| `date_type_translations` | título/descrição por idioma de cada opção (1:N; fallback = `date_types.title`) |
| `availability_slots`  | horários disponíveis por convite (1:N)                |
| `date_responses`      | escolha final (1:1 com o convite — `invitationId` único, upsert) |
| `app_config`          | configuração global (linha única `id=1`): `max_invitations` — teto de convites criados por URL |

Status: `pending` → `accepted` → `completed`.

---

## Configuração do Turso

1. Instale a CLI e faça login:
   ```bash
   # macOS / Linux
   curl -sSfL https://get.tur.so/install.sh | bash
   # Windows: veja https://docs.turso.tech/cli/installation
   turso auth login
   ```
2. Crie o banco e pegue as credenciais:
   ```bash
   turso db create date-rate
   turso db show date-rate --url          # -> TURSO_DATABASE_URL
   turso db tokens create date-rate       # -> TURSO_AUTH_TOKEN
   ```

### Variáveis de ambiente

Copie o exemplo e preencha:

```bash
cp .env.example .env
```

```env
TURSO_DATABASE_URL=libsql://date-rate-xxxx.turso.io
TURSO_AUTH_TOKEN=eyJ...
```

> **Dev local sem Turso:** deixe `TURSO_DATABASE_URL=file:local.db` e
> `TURSO_AUTH_TOKEN=` vazio. Um arquivo SQLite local será usado (já é o padrão do
> `.env.example`). Nenhuma credencial real entra no Git — `.env` é ignorado.

---

## Execução local

```bash
npm install
npm run db:migrate     # cria as tabelas
npm run db:seed        # cria o convite demo (Ana)
npm run dev            # http://localhost:3000
```

Abra o convite demo:

```
http://localhost:3000/invite/ana-demo-x7k2p
```

---

## Migrations (Drizzle)

```bash
npm run db:generate    # gera SQL a partir de src/db/schema.ts (em ./drizzle)
npm run db:migrate     # aplica as migrations (local file: ou Turso remoto)
npm run db:studio      # abre o Drizzle Studio para inspecionar/editar dados
```

> O `db:migrate` usa `scripts/migrate.ts` (via `@libsql/client`), que funciona tanto
> para `file:` local quanto para Turso remoto e registra o que já foi aplicado.

---

## Como cadastrar um novo convite

### Opção A — pela homepage (interface visual) ⭐

Abra `/` (a home do app). É um formulário de setup onde você:

1. digita o **nome** da pessoa;
2. escolhe o **idioma** dela clicando na **bandeira** (🇧🇷 pt-BR / 🇬🇧 en / 🇮🇹 it) —
   as opções de encontro no carrossel já mostram a prévia naquele idioma;
3. seleciona **quais tipos de encontro** vão aparecer (carrossel; os escolhidos
   entram numa lista abaixo). Cada opção já é gravada com título/descrição nos três
   idiomas, então a pessoa vê tudo no idioma do convite;
4. adiciona as **datas e horários** disponíveis (uma data + hora por vez);
5. clica em **Gerar link do convite** e recebe a URL pronta para copiar e enviar.

Todo o conteúdo é validado no servidor. Esse formulário respeita o mesmo teto
anti-abuso (`app_config.max_invitations`), já que a home é pública.

### Opção B — direto pela URL (mais rápido) ⭐

Basta abrir uma URL no formato `/invite/<nome>-<id>`. Se o slug ainda não existir,
o convite é **criado automaticamente** no banco, com o nome derivado do slug e um
conjunto padrão de opções (tipos de encontro + horários futuros):

```
/invite/ana-x7k2p          -> cria "Ana"
/invite/maria-clara-9fkq2  -> cria "Maria Clara"
```

- O `id` é o último segmento (após o último `-`) e serve para tornar o link difícil
  de adivinhar. Use um valor aleatório (ex.: `x7k2p`).
- Reabrir a **mesma** URL não duplica nada: mostra o estado atual (convite, escolha
  do plano ou o date já marcado).
- O idioma padrão é `pt-BR`. Para mudar o idioma/nome/opções de um convite criado
  assim, edite a linha no Drizzle Studio.

> **Limite anti-abuso:** para evitar que alguém crie convites infinitos abrindo URLs
> aleatórias (e sobrecarregue o banco), existe um teto de invitations criadas por URL.
> Ele fica em `app_config.max_invitations` (padrão **20**). Ao atingir o teto, novas
> URLs mostram uma mensagem amigável em vez de criar. **Para permitir mais**, aumente
> o valor:
>
> ```sql
> UPDATE app_config SET max_invitations = 50 WHERE id = 1;
> ```
>
> (ou edite pelo `npm run db:studio`). Convites criados manualmente pela CLI **não**
> respeitam esse teto.

### Opção C — via CLI (nome/idioma explícitos)

```bash
npm run db:invite -- --name "Ana" --locale pt-BR
```

Locales suportados: `pt-BR`, `en`, `it` (fallback `pt-BR`). O script imprime a URL
com um slug aleatório. Não conta para o teto do `app_config`.

### Opção D — via Drizzle Studio / SQL

```bash
npm run db:studio
```

Insira uma linha em `invitations` com `slug` único, `recipient_name` e `locale`.

### Como adicionar opções de encontro (`date_types`)

Para cada opção, insira uma linha em `date_types` referenciando o `invitation_id`:

| campo         | exemplo                                        |
| ------------- | ---------------------------------------------- |
| `title`       | `Restaurante`                                  |
| `description` | `Um jantar tranquilo, comida boa e conversa.`  |
| `emoji`       | `🍝` (opcional)                                 |
| `sort_order`  | `1`                                            |
| `is_active`   | `true`                                         |

### Como adicionar horários (`availability_slots`)

Para cada horário, insira uma linha em `availability_slots`:

| campo        | exemplo         |
| ------------ | --------------- |
| `date`       | `2026-09-05`    |
| `start_time` | `19:00`         |
| `end_time`   | `null` (opcional) |
| `is_active`  | `true`          |

> Datas em `YYYY-MM-DD` e horários em `HH:MM` (24h). A renderização é timezone-safe
> (o dia nunca "vira" por causa do fuso do visitante).

---

## Deploy na Vercel

1. Faça push do repositório para o GitHub.
2. Na Vercel, **New Project** → importe o repositório (framework Next.js é detectado).
3. Em **Settings → Environment Variables**, adicione:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
4. Aplique as migrations no banco Turso (a partir da sua máquina, com o `.env`
   apontando para o Turso remoto):
   ```bash
   npm run db:migrate
   ```
5. **Deploy**. Cadastre convites com `npm run db:invite` (apontando para o Turso
   remoto) e compartilhe as URLs `/invite/<slug>`.

---

## Segurança

- Nenhuma credencial no client bundle — o banco só é acessado no servidor.
- Server Actions validam que `dateType.invitationId === invitation.id` e
  `availabilitySlot.invitationId === invitation.id`, além de `isActive`.
- Convites inexistentes/desativados mostram uma página amigável de "não encontrado".
- Sem painel administrativo exposto ao destinatário.

## Acessibilidade / UX

- Mobile-first (testado em 360/390/430px). O botão **Não** nunca sai da viewport.
- O crescimento do **Sim** não quebra o layout (espaço reservado).
- Respeita `prefers-reduced-motion`.
