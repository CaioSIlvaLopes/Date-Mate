## 1. Visão Geral do Produto
* **Nome do Aplicativo:** Date & Mate
* **Conceito:** Um "Letterboxd" focado em saídas, encontros e rolês.
* **Proposta de Valor:** Permitir que usuários cadastrem, classifiquem, avaliem e descubram locais físicos e ideias abstratas de saídas, registrando suas experiências em um "diário social". O foco é na *vibe*, no tipo de companhia e na experiência, diferenciando-se de plataformas focadas apenas na infraestrutura comercial (como o TripAdvisor).

---

## 2. Identidade Visual (UI/UX)
* **Tema Principal:** Estética noturna/moderna (Fundo Escuro ou Off-White) para destacar as fotos dos locais.
* **A Dualidade de Cores:**
  * **Date (Romântico):** Laranja Pôr-do-Sol (Sunset Orange) / Vermelho Cereja.
  * **Mate (Amigos/Solo):** Azul Elétrico / Verde Mint.
* **Logo/Ícone:** Um "E comercial" (`&`) minimalista, com a metade superior na cor quente (Date) e a inferior na cor fria (Mate).
* **Estrutura da Tela Principal (Mobile):**
  * **Header:** Logo no topo esquerdo e ícone de notificações no direito.
  * **Feed (Scroll):** "Cards de Rolê" empilhados. Cada card possui: avatar de quem postou, foto de capa com cantos arredondados, título do rolê, estrelas, tags (em formato de pílula) e ícones de ação (curtir, comentar, salvar).
  * **Bottom Nav:** Barra de navegação inferior fixa com 3 ícones (Início, Buscar, Perfil).
  * **FAB (Floating Action Button):** Botão circular sobreposto acima da barra inferior, com um gradiente laranja/azul e um ícone de `+`, focado na criação de um novo Log.

---

## 3. Core Features (Funcionalidades do MVP)
* **Locais vs. Ideias:**
  * *Locais:* Estabelecimentos físicos integrados via Google Places (com endereço e coordenadas).
  * *Ideias:* Atividades conceituais sem endereço fixo (ex: "Noite de jogos em casa", "Piquenique na praia").
* **O "Log" (Diário de Experiência):**
  * Avaliação de 1 a 5 estrelas.
  * Review em texto e registro da data (`date_visited`).
  * Seleção de Companhia: `DATE`, `FRIENDS`, `SOLO`.
  * Tags de Vibe: Sistema colaborativo (ex: Romântico, Silencioso, Luz Baixa, 0800, Pet Friendly).
  * Controle de privacidade (`is_public: true/false`).
* **Social & Comunidade:**
  * Feed com as postagens das pessoas seguidas.
  * Sistema de Seguir/Seguidores.
  * Lista de "Quero Ir" (Watchlist/Salvar para depois).
  * Criação de Listas Curadas pelos usuários (públicas ou privadas).

---

## 4. Stack Tecnológica Definitiva
* **Front-end / Mobile:** React Native com **Expo** (TypeScript).
  * *Nota de prototipagem:* Estrutura visual inicial testada com HTML5 semântico e Tailwind CSS via Live Server (IP local).
* **Back-end (API):** Node.js com TypeScript (Express, Fastify ou NestJS).
* **Banco de Dados:** PostgreSQL.
* **ORM:** Prisma ou Drizzle ORM.
* **Integração Externa:** Google Places API.
  * *Estratégia de Cache:* A API do Google só é chamada na busca inicial. Após a seleção, os dados principais e o `place_id` são salvos no PostgreSQL local (`activities`) para evitar custos repetidos.
* **Hospedagem & Deploy:**
  * *Código:* GitHub.
  * *API e Banco de Dados:* Render.
  * *Front-end Web (se aplicável):* Vercel.

---

## 5. Estrutura do Banco de Dados (Esquema Relacional - PostgreSQL)

Abaixo estão as tabelas, seus campos e os tipos de dados para o MVP.

### Tabela `users` (Usuários)
* `id` (UUID, Primary Key)
* `username` (VARCHAR, Unique) - *Ex: @caiosilva*
* `email` (VARCHAR, Unique)
* `password_hash` (VARCHAR)
* `name` (VARCHAR) - *Nome de exibição*
* `bio` (VARCHAR, Nullable)
* `avatar_url` (VARCHAR, Nullable)
* `created_at` (TIMESTAMP, Default: Now)

### Tabela `activities` (Híbrida: Locais e Ideias)
* `id` (UUID, Primary Key)
* `type` (ENUM: 'PLACE', 'IDEA')
* `title` (VARCHAR)
* `description` (TEXT, Nullable)
* `google_place_id` (VARCHAR, Nullable, Unique) - *Preenchido se type for 'PLACE'*
* `address` (VARCHAR, Nullable)
* `latitude` (DECIMAL, Nullable)
* `longitude` (DECIMAL, Nullable)
* `image_url` (VARCHAR, Nullable) - *Foto de capa*
* `created_at` (TIMESTAMP, Default: Now)

### Tabela `logs` (Avaliações / Diário)
* `id` (UUID, Primary Key)
* `user_id` (UUID, Foreign Key referenciando `users`)
* `activity_id` (UUID, Foreign Key referenciando `activities`)
* `rating` (DECIMAL) - *Ex: 1.0 a 5.0*
* `review_text` (TEXT, Nullable)
* `date_visited` (DATE)
* `company_type` (ENUM: 'DATE', 'FRIENDS', 'SOLO')
* `is_public` (BOOLEAN, Default: TRUE)
* `likes_count` (INTEGER, Default: 0)
* `created_at` (TIMESTAMP, Default: Now)

### Tabela `lists` (Curadorias de Rolês)
* `id` (UUID, Primary Key)
* `user_id` (UUID, Foreign Key referenciando `users`)
* `title` (VARCHAR) - *Ex: "Dates baratos na cidade"*
* `is_public` (BOOLEAN, Default: TRUE)
* `created_at` (TIMESTAMP, Default: Now)

### Tabela `list_items` (Itens das Listas - Tabela Pivô)
* `list_id` (UUID, Foreign Key referenciando `lists`)
* `activity_id` (UUID, Foreign Key referenciando `activities`)
* `position` (INTEGER) - *Para ordenação (1º, 2º, 3º...)*
* *(Primary Key composta por `list_id` e `activity_id`)*

### Tabela `tags` (Vibe Check)
* `id` (UUID, Primary Key)
* `name` (VARCHAR, Unique) - *Ex: "Romântico", "Agitado", "Luz Baixa"*

### Tabela `activity_tags` (Vínculo de Tags com Atividades - Tabela Pivô)
* `activity_id` (UUID, Foreign Key referenciando `activities`)
* `tag_id` (UUID, Foreign Key referenciando `tags`)
* `upvotes` (INTEGER, Default: 1) - *Relevância dada pela comunidade*
* *(Primary Key composta por `activity_id` e `tag_id`)*

### Tabela `follows` (Rede Social - Seguidores)
* `follower_id` (UUID, Foreign Key referenciando `users`)
* `following_id` (UUID, Foreign Key referenciando `users`)
* `created_at` (TIMESTAMP, Default: Now)
* *(Primary Key composta por `follower_id` e `following_id`)*

### Tabela `saved_activities` (Watchlist / "Quero Ir")
* `user_id` (UUID, Foreign Key referenciando `users`)
* `activity_id` (UUID, Foreign Key referenciando `activities`)
* `created_at` (TIMESTAMP, Default: Now)
* *(Primary Key composta por `user_id` e `activity_id`)*

### Tabela `activity_likes` (Curtidas nos Locais/Ideias)
* `user_id` (UUID, Foreign Key referenciando `users`)
* `activity_id` (UUID, Foreign Key referenciando `activities`)
* `created_at` (TIMESTAMP, Default: Now)
* *(Primary Key composta por `user_id` e `activity_id`)*

---

## 6. Fluxo de Trabalho e Próximos Passos (Workflow Imediato)
1. **Validação Visual:** Concluir a formatação do HTML/CSS puro (com variáveis no `:root` e Flexbox), testando a responsividade mobile via Live Server.
2. **Repositório:** Subir a estrutura visual base para o GitHub (versionamento).
3. **Back-end:** Inicializar o projeto Node.js, instalar e configurar o Prisma ORM utilizando o esquema de banco de dados detalhado na seção 5.
4. **Integração Front e Back:** Migrar a casca HTML para componentes React Native (Expo) e conectar as ações (login, buscar lugares e postar logs) às rotas da API recém-criadas.