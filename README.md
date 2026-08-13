# Date-Mate
📄 Especificação de Produto (PRD) — MVP
1. Visão Geral do Produto
Nome do Aplicativo: Date & Mate

Conceito: Um "Letterboxd" focado em saídas, encontros e rolês.

Proposta de Valor: Permitir que usuários cadastrem, classifiquem, avaliem e descubram locais físicos e ideias abstratas de saídas, registrando suas experiências em um "diário social". O foco é na vibe, no tipo de companhia e na experiência, diferenciando-se de plataformas focadas apenas na infraestrutura comercial (como o TripAdvisor).

2. Identidade Visual (UI/UX)
Tema: Estética noturna/moderna (Fundo Escuro ou Off-White) para destacar as fotos dos locais.

A Dualidade de Cores:

Date (Romance): Laranja Pôr-do-Sol.

Mate (Amigos/Grupo): Azul Elétrico.

Logo/Ícone: Um "E comercial" (&) minimalista, com a metade superior na cor quente e a inferior na cor fria.

Estrutura da Tela Principal (Mobile):

Header: Logo no topo esquerdo e ícone de notificações no direito.

Feed (Scroll): "Cards de Rolê" empilhados. Cada card possui: avatar de quem postou, foto de capa com cantos arredondados, título do rolê, estrelas, tags (em formato de pílula) e ícones de ação (curtir, comentar, salvar).

Bottom Nav: Barra de navegação inferior fixa com 3 ícones (Início, Buscar, Perfil).

FAB (Floating Action Button): Botão circular sobreposto acima da barra inferior, com um gradiente laranja/azul e um ícone de +, focado na criação de um novo Log.

3. Core Features (Funcionalidades do MVP)
Locais vs. Ideias:

Locais: Estabelecimentos físicos integrados via Google Places (com endereço e coordenadas).

Ideias: Atividades conceituais sem endereço fixo (ex: "Noite de jogos em casa", "Piquenique na praia").

O "Log" (Diário de Experiência):

Avaliação de 1 a 5 estrelas.

Review em texto e registro da data.

Seleção de Companhia: DATE, FRIENDS, SOLO.

Tags de Vibe: Sistema colaborativo (ex: Romântico, Silencioso, Luz Baixa, 0800, Pet Friendly).

Controle de privacidade (is_public: true/false).

Social & Comunidade:

Feed com as postagens das pessoas seguidas.

Sistema de Seguir/Seguidores.

Lista de "Quero Ir" (Watchlist/Salvar para depois).

Criação de Listas Curadas pelos usuários (públicas ou privadas).

4. Arquitetura de Software e Tecnologias
Front-end / Mobile: React Native com Expo (código gerado inicialmente em HTML5 semântico e CSS3 puro para prototipagem rápida e teste no navegador via Live Server).

Back-end (API): Node.js com TypeScript (Express, Fastify ou NestJS).

Banco de Dados: PostgreSQL.

ORM: Prisma ou Drizzle ORM.

Integração Externa: Google Places API (com estratégia de cache: a API do Google só é chamada na busca inicial; após a seleção, os dados principais e o place_id são salvos no PostgreSQL local para evitar custos repetidos).

Hospedagem & Deploy:

Código: GitHub (versionamento e gestão Kanban via GitHub Projects).

API e Banco de Dados: Render.

Front-end Web: Vercel.

5. Estrutura do Banco de Dados (PostgreSQL)
A arquitetura relacional base inclui as seguintes tabelas principais:

users: id, username, email, password_hash, name, bio, avatar_url.

activities: Tabela híbrida para Locais e Ideias. id, type ('PLACE' ou 'IDEA'), title, description, google_place_id, address, latitude, longitude, image_url.

logs: A review em si. id, user_id, activity_id, rating, review_text, date_visited, company_type, is_public.

lists e list_items: Para curadorias de rolês.

follows: Tabela auto-referenciada para gerenciar quem segue quem.

saved_activities: A lista de "Quero Ir".

activity_likes: Para as curtidas nos Logs.

tags e activity_tags: Para o sistema de Vibe Check (com contador de upvotes).

6. Próximos Passos (Workflow Imediato)
Validação Visual: Concluir a formatação do HTML/CSS puro gerado, testando a responsividade no celular (via IP local: [http://192.168.48.147:5500](http://192.168.48.147:5500)).

Repositório: Subir a estrutura visual base para o GitHub.

Back-end: Inicializar o projeto Node.js, configurar o Prisma e desenhar o schema do banco de dados para criar as rotas da API.

Integração Front e Back: Migrar a casca HTML para componentes React Native (Expo) e conectar os botões de ação à API.
