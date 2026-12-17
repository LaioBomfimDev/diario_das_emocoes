# Diário das Emoções · Clínica Reability

Aplicativo para iPhone e Android feito com Expo (React Native). Um único código gera as duas versões.

## O que o app faz

- Registro diário: humor, energia, ansiedade, sono, emoções (com intensidade), sinais no corpo, registro de pensamentos da TCC e armadilhas do pensamento.
- Medicação: cadastro de medicamentos, dose e horários; checklist diário (tomei, atrasei, não tomei).
- Estratégias de regulação sugeridas conforme o registro, com respiração guiada 4–6.
- Calendário do humor por cores e indicadores do período (regulado, oscilante, rebaixado, elevado).
- Recursos nativos: lembrete diário do registro, lembretes nos horários da medicação, funciona sem internet, bloqueio por Face ID, digital ou senha e PDF para levar à sessão.
- Backup em arquivo, restauração e "Apagar todos os dados".
- Primeiro uso com consentimento LGPD e aviso do CFP; Termos e Política dentro do app.

**Privacidade por desenho:** não há servidor, cadastro nem rastreamento. Os dados ficam só no aparelho. Isso simplifica a LGPD e as declarações das lojas.

## Antes de publicar (obrigatório)

1. Em `src/legal.ts` e no documento publicado, preencha os campos `[preencher]`: razão social, CNPJ, e-mail de privacidade e encarregado de dados.
2. Confirme a responsável técnica e o CRP em `src/legal.ts` e em `src/screens/Settings.tsx`.
3. Confirme o identificador do app em `app.json` (`br.com.reability.diariodasemocoes`). Ele não pode ser trocado depois da publicação.
4. Substitua `assets/logo.png` e os ícones pela logo oficial em alta resolução (o ícone precisa de 1024 × 1024 px, sem transparência).
5. Publique a Política de Privacidade em um link público (as duas lojas exigem a URL).

## Versão web na Vercel

O mesmo código gera uma versão para navegador, e as páginas públicas dos Termos e da Política (exigidas pelas lojas).

1. Na Vercel: **Add New > Project**, importe este repositório do GitHub.
2. Framework Preset: **Other**. As configurações já vêm de `vercel.json` (instalação `npm ci`, build `npx expo export --platform web`, pasta `dist`).
3. **Environment Variables: nenhuma.** O app não usa servidor, banco nem chaves (veja `.env.example`).
4. Deploy.

Depois do deploy:
- App no navegador: `https://SEU-DOMINIO/`
- Política de Privacidade (URL para as lojas): `https://SEU-DOMINIO/privacidade`
- Termos de Uso: `https://SEU-DOMINIO/termos`

No navegador não há lembretes nem bloqueio por Face ID (são recursos do app instalado). O PDF abre a janela de impressão, onde é possível salvar como PDF. Os registros ficam salvos só naquele navegador.

Ao mudar `src/legal.ts`, rode `npm run legal` para atualizar as páginas em `public/`.

## Rodar e testar

Requisitos: Node.js LTS e uma conta gratuita em https://expo.dev/signup

```bash
npm install
npx tsc --noEmit                                      # verificação de tipos
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview  # gera um APK para instalar em celulares Android de teste
npx eas-cli@latest build -p ios --profile development  # versão de teste para iPhone (exige a conta Apple)
```

Lembretes, Face ID e PDF só funcionam em build instalado no celular (não no Expo Go).

## Publicar

```bash
npx eas-cli@latest build -p ios --profile production
npx eas-cli@latest build -p android --profile production
npx eas-cli@latest submit -p ios
npx eas-cli@latest submit -p android
```

No Google Play, o primeiro arquivo (.aab) deve ser enviado manualmente pelo Play Console. Os seguintes podem usar o `submit`.

## Checklist das lojas

**Preço (valor único)**
- Apple: em App Store Connect, assine o contrato de apps pagos (Paid Apps Agreement) e preencha os dados bancários e fiscais. Depois defina o preço do app.
- Google: crie o perfil de pagamentos (conta de comerciante) no Play Console e marque o app como **pago desde o início**. No Google Play, um app publicado como gratuito não pode virar pago depois.

**Privacidade**
- Apple (rótulo de privacidade): "Dados não coletados".
- Google (Segurança dos dados): nenhum dado coletado ou compartilhado, porque tudo é processado apenas no aparelho.
- Google (declaração de apps de saúde, em Política > Conteúdo do app): saúde mental e comportamental; gerenciamento de medicamentos.

**Conteúdo da página**
- Classificação etária: responda ao questionário de cada loja (o app tem tema de saúde mental e menciona medicação).
- Capturas de tela: iPhone 6,9" e Android (telefone).
- Descrição: deixe claro que é ferramenta de autorregistro e psicoeducação, e não psicoterapia ou diagnóstico.
- Contato de suporte e URL da Política de Privacidade.

## Estrutura

```
App.tsx                 navegação por abas, bloqueio e primeiro uso
src/content.ts          frases, emoções, armadilhas e estratégias
src/logic.ts            tipos, datas e cálculo dos indicadores
src/store.tsx           armazenamento local (AsyncStorage)
src/notify.ts           lembretes locais
src/files.ts            PDF, backup e restauração
src/legal.ts            Termos de Uso e Política de Privacidade
src/screens/            telas: Hoje, Estratégias, Calendário, Indicadores, Ajustes e Gate (consentimento e bloqueio)
```

Critérios dos indicadores (em `src/logic.ts`): com pelo menos 4 registros no período, **rebaixado** se o humor médio for 3,5 ou menos; **elevado** se o humor médio for 7,5 ou mais com energia média de 7 ou mais; **oscilante** se o desvio-padrão do humor for 2,2 ou mais ou a variação média entre dias seguidos for 2,5 ou mais; caso contrário, **regulado**.
