# Diário das Emoções · Clínica Reability

Aplicativo para iPhone e Android feito com Expo (React Native), com login pelo Google (e pela Apple no iPhone) e dados guardados no Supabase, região São Paulo. A pasta `site/` é o site público (apresentação, Política de Privacidade, Termos e exclusão de conta), hospedado na Vercel.

## Como funciona

- **Login obrigatório:** Google em todos os aparelhos; no iPhone também "Entrar com a Apple" (a App Store exige uma opção equivalente quando o app oferece login do Google).
- **Primeiro acesso:** a pessoa lê e aceita os Termos e a Política (consentimento LGPD para dados de saúde). A data e a versão aceitas ficam registradas.
- **Dados na nuvem:** registros e medicamentos ficam no Supabase. Regras de segurança no banco (RLS) garantem que cada conta só acesse os próprios dados.
- **Funciona sem internet:** tudo é salvo primeiro no aparelho e enviado quando a conexão volta. Trocar de celular é só entrar com a mesma conta.
- **No aparelho (não vão para a nuvem):** horário dos lembretes e bloqueio por Face ID, digital ou senha.
- **Direitos LGPD no app:** exportar dados (arquivo), excluir conta e todos os dados (Ajustes), sair da conta.
- **Recursos:** registro diário, registro de pensamentos (TCC), medicação com checklist e lembretes, estratégias com respiração guiada, calendário, indicadores (regulado, oscilante, rebaixado, elevado) e PDF para a sessão.

## 1. Configurar o Supabase (uma vez)

1. Crie uma conta em https://supabase.com e um projeto novo. **Região: South America (São Paulo).**
2. Em **SQL Editor**, cole todo o conteúdo de `supabase/migrations/0001_diario.sql` e clique em **Run**. Isso cria as tabelas, as regras de segurança e a função de exclusão de conta.
3. Em **Authentication > URL Configuration**, em **Redirect URLs**, adicione: `diarioemocoes://**`
4. Em **Authentication > Providers > Google**: ative e cole o *Client ID* e o *Client Secret* do passo 2 abaixo.
5. Em **Authentication > Providers > Apple**: ative e, em *Client IDs*, coloque `br.com.reability.diariodasemocoes` (o mesmo `bundleIdentifier` do `app.json`). Para o login nativo do iPhone não é preciso gerar chave secreta.
6. Em **Project Settings > API**, copie a *Project URL* e a chave *publishable* (ou *anon*). Elas vão para as variáveis de ambiente (passo 3).

**Plano:** o plano gratuito pausa projetos sem uso e não inclui backups diários. Para o app publicado, use o plano pago (consulte o preço atual em supabase.com/pricing) e assine o contrato de tratamento de dados (DPA) da Supabase no painel, que formaliza o papel dela como operadora (LGPD).

## 2. Criar o login do Google (uma vez)

1. Acesse https://console.cloud.google.com, crie um projeto e configure a **Tela de consentimento OAuth** (nome do app, e-mail de suporte, logo, links da Política e dos Termos do site).
2. Em **Credenciais > Criar credenciais > ID do cliente OAuth**, escolha **Aplicativo da Web**.
3. Em **URIs de redirecionamento autorizados**, coloque: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
4. Copie o *Client ID* e o *Client Secret* para o Supabase (passo 1.4).

## 3. Variáveis de ambiente

Veja `.env.example`. São duas, ambas públicas por natureza (a proteção vem do RLS):

```
EXPO_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

- Para testar no computador: copie `.env.example` para `.env.local` e preencha.
- Para os builds na nuvem (EAS): cadastre com `npx eas-cli@latest env:create` (os comandos prontos estão no `.env.example`).
- **Nunca** coloque a chave `service_role`/`secret` no app ou no GitHub.
- **Vercel: nenhuma variável.** O site é estático.

## 4. Site na Vercel

1. Na Vercel: **Add New > Project** e importe este repositório.
2. Framework Preset: **Other**. O `vercel.json` já define tudo (pasta `site`, sem instalação nem build).
3. **Environment Variables: deixe vazio.** Deploy.

Endereços:
- `/` apresentação do app
- `/privacidade` Política de Privacidade (URL para as lojas e para a tela de consentimento do Google)
- `/termos` Termos de Uso
- `/excluir-conta` instruções de exclusão de conta (o Google Play exige esse link)

Ao mudar `src/legal.ts`, rode `npm run legal` para atualizar `site/privacidade.html` e `site/termos.html`. Quando o app estiver nas lojas, troque os links `href="#"` dos botões em `site/index.html`.

## 5. Rodar, testar e publicar

```bash
npm install
npx tsc --noEmit && npx expo lint                     # verificação
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview  # APK para testar no Android
npx eas-cli@latest build -p ios --profile development  # versão de teste para iPhone
npx eas-cli@latest build -p ios --profile production
npx eas-cli@latest build -p android --profile production
npx eas-cli@latest submit -p ios
npx eas-cli@latest submit -p android                   # o 1º .aab do Android vai manual pelo Play Console
```

Login, lembretes, Face ID e PDF só funcionam em build instalado no celular (não no Expo Go).

## Antes de publicar (obrigatório)

1. Preencha os campos `[preencher]` e `[confirmar prazo]` em `src/legal.ts`, no documento dos termos e em `site/excluir-conta.html`; depois rode `npm run legal`.
2. Confirme a responsável técnica e o CRP (`src/legal.ts`, `src/screens/Settings.tsx`, `site/index.html`).
3. Confirme o identificador `br.com.reability.diariodasemocoes` em `app.json` (não pode mudar depois de publicado) e use o mesmo no Supabase (Apple).
4. Troque `assets/logo.png` e os ícones pela logo oficial em alta resolução (ícone 1024 × 1024 px, sem transparência).
5. Crie uma conta de teste (Google) para os revisores das lojas e informe-a nas notas de revisão: eles precisam entrar para avaliar o app.

## Checklist das lojas

**Preço (valor único)**
- Apple: assine o Paid Apps Agreement e preencha dados bancários e fiscais no App Store Connect; depois defina o preço.
- Google: crie o perfil de pagamentos no Play Console e marque o app como **pago desde o início** (um app publicado como gratuito não pode virar pago).

**Privacidade**
- Apple (rótulo de privacidade): dados coletados e vinculados à pessoa, **sem rastreamento**: Saúde e condicionamento (registros de humor e medicação), Informações de contato (nome, e-mail) e Identificadores (ID do usuário). Finalidade: funcionalidade do app.
- Google (Segurança dos dados): coleta de informações pessoais (nome, e-mail, ID) e informações de saúde; dados criptografados em trânsito; a pessoa pode pedir a exclusão (link `/excluir-conta`); nenhum compartilhamento com terceiros.
- Google (Conteúdo do app > Apps de saúde): saúde mental e comportamental; gerenciamento de medicamentos.
- As duas lojas exigem exclusão de conta dentro do app: está em Ajustes.

**Melhoria recomendada:** ao excluir uma conta criada com a Apple, a Apple recomenda revogar o token pelo serviço REST do Sign in with Apple. Isso exige uma função no servidor com a chave da Apple e pode ser acrescentado depois.

## Estrutura

```
App.tsx                      fluxo: login > consentimento > bloqueio > abas
src/supabase.ts              cliente Supabase (sessão guardada no aparelho)
src/auth.ts                  login com Google (navegador seguro do sistema) e com Apple (nativo)
src/store.tsx                registros e medicamentos: cache local + sincronização
src/logic.ts                 tipos, datas e cálculo dos indicadores
src/content.ts               frases, emoções, armadilhas e estratégias
src/notify.ts                lembretes locais
src/files.ts                 PDF e exportação de dados
src/legal.ts                 Termos de Uso e Política de Privacidade (exibidos no app)
src/screens/                 Gate (login, consentimento, bloqueio), Hoje, Estratégias, Calendário, Indicadores, Ajustes
supabase/migrations/         banco de dados: tabelas, RLS e exclusão de conta
site/                        site público estático (Vercel)
scripts/gerar-paginas-legais.mjs   gera as páginas legais do site a partir de src/legal.ts
```

Critérios dos indicadores (em `src/logic.ts`): com pelo menos 4 registros no período, **rebaixado** se o humor médio for 3,5 ou menos; **elevado** se o humor médio for 7,5 ou mais com energia média de 7 ou mais; **oscilante** se o desvio-padrão do humor for 2,2 ou mais ou a variação média entre dias seguidos for 2,5 ou mais; caso contrário, **regulado**.
