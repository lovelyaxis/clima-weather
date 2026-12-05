# 🌊 Litoral Norte Weather

Aplicação full-stack para acompanhar **clima, previsão e condições do mar** nas quatro cidades do Litoral Norte de São Paulo: **Caraguatatuba, São Sebastião, Ilhabela e Ubatuba**.

O projeto reúne previsão atual, próximas 48 horas e 7 dias, condições de ondas por praia, favoritos, alertas personalizados e histórico de buscas — com autenticação, tema claro/escuro e interface totalmente em português.

---

## ✨ Funcionalidades

- **Autenticação** com cadastro, login, JWT, senha protegida por bcrypt e sessão persistida.
- **Dashboard** com saudação, resumo do clima, favoritos, alertas disparados, previsão de 7 dias e buscas recentes.
- **Cidades** com clima atual, 48 horas de previsão horária, tendência de 7 dias e praias da cidade.
- **Praias** com ondas, período, direção, temperatura da água e vento.
- **Leitura orientativa** para banho, surf e passeio de barco, calculada no servidor.
- **Favoritos** de cidades e praias, com atualização imediata em toda a interface.
- **Alertas** de chuva, vento e ondas, com limites independentes, ativação/pausa e indicação de disparo.
- **Histórico** de cidades e praias abertas, com limite automático e opção de limpar.
- **Configurações** de perfil, troca de senha, unidades (°C/°F, km/h/mph/kt) e tema.
- **UX** responsiva, dark mode, skeletons, toasts, estados vazios/erro, foco visível e navegação por teclado.

---

## 🧱 Stack

| Camada | Tecnologias |
| --- | --- |
| Front-end | React 19 (JSX), Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router, lucide-react |
| Back-end | Node.js (ESM), Express 5, Prisma 6, MySQL, JWT, bcryptjs, Zod |
| Dados externos | [Open-Meteo Forecast API](https://open-meteo.com/) e [Open-Meteo Marine API](https://open-meteo.com/en/docs/marine-weather-api) |
| Qualidade | ESLint flat config, build Vite, smoke tests de API e verificação de UI com Puppeteer |

Sem TypeScript, conforme o escopo do projeto.

---

## 📁 Estrutura

```text
clima-litoral-norte/
├─ client/                  # React + Vite
│  ├─ public/               # favicon
│  └─ src/
│     ├─ components/        # UI compartilhada (cards, gráficos, modal, etc.)
│     ├─ context/           # Auth, tema, toasts e favoritos
│     ├─ hooks/             # useAuth, useApiQuery, useUnits...
│     ├─ layouts/           # AppLayout e AuthLayout
│     ├─ lib/               # constantes, formato, unidades e validação
│     ├─ pages/             # Dashboard, Cities, Beaches, Alerts...
│     ├─ routes/            # router e guards
│     └─ services/api.js    # wrapper de fetch com JWT e ApiError
├─ server/                  # API Express + Prisma
│  ├─ prisma/               # schema, migration e seed
│  └─ src/
│     ├─ config/            # validação de variáveis de ambiente
│     ├─ controllers/       # auth, cities, beaches, favorites, alerts...
│     ├─ middlewares/       # auth, CORS, erros, rate limit, validação
│     ├─ routes/            # rotas /api
│     ├─ services/          # Open-Meteo, cache, agregações e serializers
│     ├─ utils/             # clima, ratings, parse de ids
│     └─ validators/        # schemas Zod
└─ scripts/setup.js         # setup automatizado do ambiente
```

---

## 🚀 Começando

### Pré-requisitos

- Node.js **20.19+**
- MySQL **8+** em execução
- npm

### Setup rápido

```bash
npm run setup
npm run dev
```

O `npm run setup`:

1. instala as dependências da raiz, do servidor e do cliente;
2. cria `server/.env` a partir de `.env.example` (se ainda não existir) com um `JWT_SECRET` aleatório;
3. cria o banco MySQL informado em `DATABASE_URL`;
4. aplica as migrations (`prisma migrate deploy`);
5. gera o Prisma Client;
6. popula cidades, praias, usuário demo, favoritos, alertas e histórico.

> Se o `.env` tiver acabado de ser criado, confira a `DATABASE_URL` e rode `npm run setup` novamente.
>
> No Windows, pare a API antes de rodar o setup caso ela já esteja em execução: o `prisma generate` pode não conseguir substituir o engine DLL que está em uso.

Depois acesse:

- Interface: **http://localhost:5173**
- API: **http://localhost:3000/api**
- Health check: **http://localhost:3000/api/health**

### Credenciais demo

```text
E-mail: teste@exemplo.com
Senha:  123456
```

### Configuração manual

```bash
cp server/.env.example server/.env
```

Edite `server/.env`:

```env
DATABASE_URL="mysql://root:senha@localhost:3306/litoral_norte_weather"
JWT_SECRET="um-segredo-longo-aleatorio-e-unico"
JWT_EXPIRES_IN="7d"
PORT=3000
CLIENT_URL="http://localhost:5173"
```

Depois:

```bash
npm install
npm --prefix server install
npm --prefix client install
npm --prefix server exec prisma migrate deploy
npm --prefix server exec prisma generate
npm --prefix server run db:seed
npm run dev
```

---

## 🧪 Scripts

Na raiz:

| Comando | O que faz |
| --- | --- |
| `npm run setup` | Prepara banco, migrations, Prisma Client e seed |
| `npm run dev` | Sobe API e interface em paralelo |
| `npm run dev:server` | Sobe apenas a API com `node --watch` |
| `npm run dev:client` | Sobe apenas o Vite |
| `npm run lint` | ESLint do front-end |
| `npm run build` | Build de produção do front-end |
| `npm start` | Inicia a API em modo produção |

No servidor:

| Comando | O que faz |
| --- | --- |
| `npm run dev` | API com reload automático |
| `npm start` | API sem watch |
| `npm run db:migrate` | Cria/aplica migrations em desenvolvimento |
| `npm run db:seed` | Repopula os dados de exemplo |
| `npm run db:studio` | Abre o Prisma Studio |

---

## 🔌 API

Base: `/api`. Rotas de clima são públicas; favoritos, alertas, histórico, dashboard e dados do usuário exigem `Authorization: Bearer <token>`.

| Método | Rota | Auth | Descrição |
| --- | --- | --- | --- |
| `GET` | `/health` | — | Status da API e do banco |
| `POST` | `/auth/register` | — | Cria conta e retorna token |
| `POST` | `/auth/login` | — | Login e retorno do token |
| `GET` | `/auth/me` | ✅ | Usuário autenticado |
| `PATCH` | `/auth/me` | ✅ | Atualiza nome, e-mail e unidades |
| `PATCH` | `/auth/me/password` | ✅ | Troca a senha |
| `GET` | `/cities` | — | Lista cidades com clima atual |
| `GET` | `/cities/:slug` | — | Cidade, clima completo (48h/7d) e praias |
| `GET` | `/beaches` | — | Lista praias (`?cityId`, `?citySlug`, `?search`) |
| `GET` | `/beaches/:slug` | — | Praia com mar (48h/7d) e ratings |
| `GET` | `/dashboard` | ✅ | Resumo, favoritos, alertas e buscas recentes |
| `GET` | `/favorites` | ✅ | Favoritos do usuário com condições atuais |
| `GET` | `/favorites/ids` | ✅ | IDs de cidades/praias favoritas |
| `POST` | `/favorites` | ✅ | Favorita cidade (`cityId`) ou praia (`beachId`) |
| `DELETE` | `/favorites/:id` | ✅ | Remove favorito do próprio usuário |
| `GET` | `/alerts` | ✅ | Alertas do usuário com avaliação atual |
| `POST` | `/alerts` | ✅ | Cria alerta |
| `PATCH` | `/alerts/:id` | ✅ | Atualiza alerta |
| `DELETE` | `/alerts/:id` | ✅ | Exclui alerta |
| `GET` | `/history` | ✅ | Histórico (`?limit=1..50`) |
| `POST` | `/history` | ✅ | Registra cidade e/ou termo buscado |
| `DELETE` | `/history` | ✅ | Limpa o histórico |
| `DELETE` | `/history/:id` | ✅ | Remove um registro |

### Formato de resposta

Sucesso:

```json
{ "data": {}, "meta": {} }
```

Erro:

```json
{
  "error": {
    "message": "Mensagem legível",
    "details": { "fieldErrors": { "campo": ["Erro"] } }
  }
}
```

Códigos usados: `200`, `201`, `204`, `400` (validação), `401` (não autenticado), `403` (origem CORS), `404` (não encontrado ou recurso de outro usuário), `409` (conflito/duplicidade), `429` (rate limit) e `502` (falha na Open-Meteo).

### Exemplo rápido

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"teste@exemplo.com","password":"123456"}' \
  | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).data.token))")

curl -s http://localhost:3000/api/dashboard -H "Authorization: Bearer $TOKEN"
```

---

## 🌤️ Integração com a Open-Meteo

- **Forecast API**: temperatura, sensação, umidade, precipitação, vento, rajadas, UV, nascer/pôr do sol, previsão horária e diária.
- **Marine API**: altura, direção e período das ondas, swell e temperatura da superfície do mar.
- O **front-end nunca chama a Open-Meteo diretamente**. Todas as chamadas passam pela API.
- Cache em memória de **10 minutos**, com deduplicação de requisições em andamento e limite de entradas.
- Timezone fixada em `America/Sao_Paulo`.
- A tábua de **marés não está disponível** na Open-Meteo Marine. Por isso a interface informa explicitamente que os horários de maré não são exibidos.
- As classificações de **Banho, Surf e Barco** são uma leitura orientativa calculada no servidor a partir de altura/período das ondas e vento. Não substituem orientação de salva-vidas ou da Capitania dos Portos.

---

## 🚨 Como os alertas são avaliados

Cada alerta pertence a uma cidade e pode ter até três limites opcionais:

- **Chuva**: maior probabilidade prevista nas próximas 24 horas.
- **Vento**: vento atual da cidade.
- **Ondas**: altura atual das ondas na cidade.

O alerta é marcado como **disparado** quando pelo menos uma condição ativa alcança o limite. Alertas pausados continuam salvos, mas não são avaliados como disparados.

---

## 🗄️ Modelo de dados

- **User**: nome, e-mail único, senha (hash), unidades e relações.
- **City**: nome, slug, coordenadas, região, descrição, cor de destaque e praias.
- **Beach**: nome, slug, coordenadas, orientação, perfil e cidade.
- **Favorite**: usuário + cidade **ou** praia (com unicidade por usuário).
- **Alert**: usuário + cidade + limites de chuva, vento e ondas + ativo.
- **SearchHistory**: usuário + cidade/termo + data.

O seed é idempotente para cidades e praias e recria favoritos, alertas e histórico apenas do usuário demo.

---

## 🔐 Segurança e isolamento

- Senhas com **bcrypt** (12 rounds).
- JWT com expiração configurável.
- **Helmet**, CORS restrito por origem e rate limit global + limite específico em autenticação.
- Validação de entrada com **Zod** no servidor.
- Recursos de outro usuário retornam **404**, evitando vazamento de existência.
- Erros internos não expõem stack trace para o cliente.
- `.env` não versionado; `.env.example` documenta as variáveis.

---

## ✅ Verificações realizadas

- `npm run lint` sem erros ou avisos.
- `npm run build` concluído com sucesso.
- Smoke test da API com **70 verificações**: cidades, praias, 48h/7d, dashboard, login, CRUD de favoritos e alertas, histórico, unidades, troca de senha, validações `400`, `401`, `404`, `409`, isolamento entre usuários e proxy `/api` do Vite.
- Verificação de UI com **Puppeteer + Edge** em desktop e mobile: login, cadastro, dashboard, cidades, detalhe de cidade, praias, detalhe de praia, favoritar/desfavoritar, favoritos, criação/exclusão de alerta, configurações, tema claro/escuro, sidebar mobile e página 404 — sem erros de console.

---

## 📌 Decisões de produto

- **Marcas e tema**: identidade “Litoral Norte Weather”, paleta oceano/teal, sidebar escura e dark mode persistido no navegador.
- **Unidades por usuário**: temperatura e vento são preferências de conta, não apenas do navegador.
- **Favoritos flexíveis**: uma cidade ou uma praia, nunca ambos no mesmo registro.
- **Histórico discreto**: registra abertura de cidades/praias, com deduplicação de 2 minutos e limite de 50 entradas.
- **Dados de maré**: ausência assumida e comunicada na interface, em vez de inventar horários.
- **API pública para clima**: facilita consulta e cache; dados pessoais permanecem protegidos.

---

## 🧭 Próximos passos possíveis

- Notificações por e-mail/push quando um alerta disparar.
- Integração com uma fonte de tábua de marés.
- Comparação lado a lado entre cidades e praias.
- Previsão por hora da água do mar nos cards.
- Testes automatizados de unidade e integração no CI.

---

## 📄 Licença

Projeto de estudo. Os dados meteorológicos pertencem à Open-Meteo e estão sujeitos aos termos do provedor.
