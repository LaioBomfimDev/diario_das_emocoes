// Textos legais exibidos dentro do app. Mantenha igual ao documento publicado.
// Antes de enviar às lojas, preencha os campos marcados com [preencher].
export type LegalDoc = { title: string; updated: string; intro: string; sections: { h: string; p: string[] }[] };

const CONTATO = 'Clínica Reability · R. Simões Filho, 350, Boa Vista, Catu (BA), CEP 48110-000 · (71) 99970-3912 · [e-mail de contato]';

export const PRIVACY: LegalDoc = {
  title: 'Política de Privacidade',
  updated: '21 de dezembro de 2026',
  intro: 'O Diário das Emoções guarda seus registros na sua conta, em servidor localizado no Brasil, protegidos para que só você tenha acesso a eles pelo aplicativo. A equipe da Clínica Reability não consulta o conteúdo dos seus registros.',
  sections: [
    { h: '1. Quem é a controladora', p: ['Clínica Reability, razão social [preencher], CNPJ [preencher]. Endereço: R. Simões Filho, 350, Boa Vista, Catu (BA), CEP 48110-000. Telefone: (71) 99970-3912. E-mail para privacidade: [preencher]. Encarregada(o) de dados (LGPD, art. 41): [nome e e-mail].'] },
    { h: '2. Quais dados o aplicativo trata', p: [
      'Dados da conta: nome, e-mail e identificador fornecidos pelo Google ou pela Apple quando você entra. Com a Apple, você pode ocultar seu e-mail real.',
      'Dados que você registra: humor, energia, ansiedade, horas de sono, emoções, sinais no corpo, pensamentos, situações, estratégias usadas, medicamentos, doses e horários. São dados pessoais sensíveis referentes à saúde (LGPD, art. 5º, II).',
      'Registro do consentimento: data e versão dos termos aceitos.',
      'Preferências do aparelho: horário dos lembretes e bloqueio por biometria ficam só no seu celular.',
      'Compra: o pagamento é feito pela App Store ou pelo Google Play. A clínica não recebe seus dados de cartão.',
      'O aplicativo não usa ferramentas de análise, publicidade ou rastreamento e não coleta localização, contatos, fotos ou identificadores de publicidade.'] },
    { h: '3. Onde os dados ficam', p: [
      'Os registros são armazenados no Supabase, empresa que hospeda o banco de dados do aplicativo na condição de operadora (LGPD, art. 5º, VII), em servidores na região de São Paulo. Os dados trafegam criptografados (HTTPS) e ficam criptografados no armazenamento. Regras de segurança no banco garantem que cada conta só acesse os próprios registros.',
      'Uma cópia dos seus registros também fica no aparelho, para o app funcionar sem internet. O que você registra sem conexão é enviado quando a internet volta.'] },
    { h: '4. Para que os dados são usados', p: [
      'Guardar seus registros e permitir que você os acesse em qualquer aparelho com a sua conta; mostrar o calendário e os indicadores do humor e sugerir estratégias de regulação emocional; enviar lembretes locais de registro e de medicação, gerados pelo próprio aparelho; gerar o PDF ou o arquivo de exportação quando você pedir.',
      'Seus dados não são vendidos, não são usados para publicidade e não são usados para treinar sistemas de inteligência artificial.'] },
    { h: '5. Base legal e consentimento', p: ['No primeiro acesso, o aplicativo pede seu consentimento específico e destacado para tratar dados de saúde (LGPD, art. 11, I). Você pode revogá-lo a qualquer momento excluindo sua conta em Ajustes > Excluir minha conta e meus dados.'] },
    { h: '6. Quem pode acessar', p: [
      'Você, pelo aplicativo, com a sua conta Google ou Apple.',
      'Acesso administrativo: o acesso técnico ao banco é restrito, registrado e usado apenas para manutenção, para atender um pedido seu de suporte ou para cumprir obrigação legal ou ordem judicial.',
      'Google e Apple participam apenas do login e não recebem seus registros.',
      'Arquivos que você exporta (PDF ou dados) seguem com quem você escolher compartilhar, por exemplo o seu psicólogo.',
      'Eventuais acessos técnicos da operadora a partir de outros países seguem contrato de tratamento de dados e as salvaguardas do art. 33 da LGPD.'] },
    { h: '7. Bloqueio por biometria ou senha', p: ['O bloqueio usa o Face ID, a impressão digital ou a senha do próprio aparelho. A verificação é feita pelo sistema operacional: o aplicativo recebe apenas a resposta "autorizado" ou "não autorizado" e nunca tem acesso aos seus dados biométricos.'] },
    { h: '8. Por quanto tempo os dados ficam guardados', p: ['Enquanto sua conta existir. Ao excluir a conta pelo aplicativo, sua conta, seus registros e seus medicamentos são apagados do banco imediatamente e do aparelho. Cópias de segurança automáticas do provedor são eliminadas conforme a rotina de backups, em até [confirmar prazo] dias.'] },
    { h: '9. Seus direitos (LGPD, art. 18)', p: ['Você pode acessar e corrigir seus dados no aplicativo, exportá-los em Ajustes > Exportar meus dados e eliminá-los excluindo a conta. Para outros pedidos, escreva para o e-mail de privacidade acima. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).'] },
    { h: '10. Incidentes de segurança', p: ['Em caso de incidente que possa causar risco ou dano relevante, a clínica comunicará você e a ANPD, conforme o art. 48 da LGPD.'] },
    { h: '11. Crianças e adolescentes', p: ['O aplicativo é destinado a maiores de 18 anos. Adolescentes podem usá-lo com consentimento e acompanhamento do responsável legal e, preferencialmente, de um psicólogo. Não é indicado para crianças.'] },
    { h: '12. Alterações', p: ['Esta política pode ser atualizada. A versão vigente fica disponível no aplicativo e na página pública, com a data da última atualização. Mudanças relevantes serão informadas no aplicativo.'] },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Termos de Uso',
  updated: '21 de dezembro de 2026',
  intro: 'Ao comprar e usar o Diário das Emoções, você concorda com estes termos. O aplicativo é uma ferramenta de autorregistro e psicoeducação. Ele não é psicoterapia, não faz avaliação psicológica e não dá diagnóstico.',
  sections: [
    { h: '1. O que o aplicativo oferece', p: ['Registro diário de humor, energia, ansiedade, sono, emoções, sinais no corpo e pensamentos; estratégias de regulação emocional baseadas na Terapia Cognitivo-Comportamental (TCC) e na neurociência; calendário e indicadores do humor; checklist e lembretes de medicação; exportação em PDF. Para usar, você entra com uma conta Google ou Apple e pode excluir a conta, com todos os dados, a qualquer momento em Ajustes.'] },
    { h: '2. Natureza do serviço e Conselho Federal de Psicologia', p: [
      'O conteúdo foi elaborado sob responsabilidade técnica de Denise Neves, psicóloga, CRP 03/10696, da Clínica Reability, observando o Código de Ética Profissional do Psicólogo (Resolução CFP nº 010/2005) e a Resolução CFP nº 09/2024, que regulamenta o exercício da Psicologia mediado por tecnologias digitais.',
      'Não é atendimento psicológico. Usar o aplicativo não cria vínculo terapêutico com a psicóloga responsável nem com a clínica, e nenhum profissional acompanha os registros feitos no app.',
      'Não é avaliação nem diagnóstico. Os indicadores (regulado, oscilante, rebaixado, elevado) são cálculos simples feitos a partir do que você registra. Eles não usam instrumentos psicológicos padronizados e não substituem a avaliação de um profissional.',
      'Não substitui tratamento. O aplicativo apoia, mas não substitui, o acompanhamento com psicólogo, psiquiatra ou outro profissional de saúde. Recomendamos levar seus registros às sessões e interpretá-los junto com o seu psicólogo.',
      'Sigilo. Coerente com o dever de sigilo previsto no Código de Ética, os registros ficam protegidos na sua conta, e a equipe da clínica não consulta o conteúdo deles (ver Política de Privacidade).'] },
    { h: '3. Situações de crise', p: ['O aplicativo não é um serviço de emergência e não monitora seus registros. Se você estiver em sofrimento intenso ou pensar em se machucar, procure ajuda imediatamente: CVV, Centro de Valorização da Vida, no 188 (gratuito, 24 horas) ou cvv.org.br; SAMU no 192; pronto-socorro mais próximo ou CAPS da sua cidade.'] },
    { h: '4. Medicação', p: ['O checklist e os lembretes ajudam você a lembrar das doses, mas não são orientação médica. Não inicie, altere ou suspenda nenhum medicamento por conta própria; em caso de dúvida ou efeito indesejado, fale com o médico que prescreveu. Lembretes podem falhar se as notificações estiverem desligadas, o aparelho estiver sem bateria ou o sistema limitar o app.'] },
    { h: '5. Compra e licença', p: ['O aplicativo é vendido por valor único, sem mensalidade, pela App Store ou pelo Google Play. A compra dá uma licença pessoal, intransferível e não exclusiva para usar o aplicativo nos aparelhos vinculados à sua conta da loja. Pedidos de reembolso são feitos pela loja onde você comprou, conforme as regras da Apple ou do Google e o Código de Defesa do Consumidor.'] },
    { h: '6. Suas responsabilidades', p: ['Proteger o acesso ao seu aparelho e, se quiser, ligar o bloqueio do aplicativo. Manter o acesso à sua conta Google ou Apple, que é o que dá acesso aos seus registros, e não compartilhá-la com outras pessoas. Compartilhar o PDF ou o backup apenas com pessoas de sua confiança. Usar o aplicativo apenas para fins pessoais e lícitos.'] },
    { h: '7. Propriedade intelectual', p: ['Textos, estratégias, frases, marca, logotipo e design pertencem à Clínica Reability. Não é permitido copiar, revender ou distribuir o conteúdo sem autorização. Os registros que você faz são seus.'] },
    { h: '8. Limitação de responsabilidade', p: ['Respeitados os direitos garantidos pelo Código de Defesa do Consumidor, a clínica não se responsabiliza por decisões tomadas apenas com base nos indicadores do aplicativo, nem por indisponibilidades temporárias do serviço, da internet ou dos provedores de login. Registros feitos sem conexão ficam no aparelho até serem enviados; sair da conta antes do envio pode apagá-los.'] },
    { h: '9. Atualizações e alterações', p: ['O aplicativo pode receber atualizações de conteúdo e de segurança. Estes termos podem ser alterados, e a versão vigente fica disponível no aplicativo.'] },
    { h: '10. Lei aplicável', p: ['Estes termos seguem as leis brasileiras, incluindo a Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e o Código de Defesa do Consumidor (Lei nº 8.078/1990). Fica eleito o foro do domicílio do consumidor.'] },
    { h: '11. Contato', p: [CONTATO] },
  ],
};
