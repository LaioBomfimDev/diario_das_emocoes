// Textos legais exibidos dentro do app. Mantenha igual ao documento publicado.
// Antes de enviar às lojas, preencha os campos marcados com [preencher].
export type LegalDoc = { title: string; updated: string; intro: string; sections: { h: string; p: string[] }[] };

const CONTATO = 'Clínica Reability · R. Simões Filho, 350, Boa Vista, Catu (BA), CEP 48110-000 · (71) 99970-3912 · [e-mail de contato]';

export const PRIVACY: LegalDoc = {
  title: 'Política de Privacidade',
  updated: '17 de dezembro de 2026',
  intro: 'O Diário das Emoções guarda todos os seus registros somente no seu aparelho. A Clínica Reability não recebe, não acessa e não armazena nenhuma informação que você registra no aplicativo.',
  sections: [
    { h: '1. Quem é a controladora', p: ['Clínica Reability, razão social [preencher], CNPJ [preencher]. Endereço: R. Simões Filho, 350, Boa Vista, Catu (BA), CEP 48110-000. Telefone: (71) 99970-3912. E-mail para privacidade: [preencher]. Encarregada(o) de dados (LGPD, art. 41): [nome e e-mail].'] },
    { h: '2. Quais dados o aplicativo trata', p: [
      'Dados que você registra: humor, energia, ansiedade, horas de sono, emoções, sinais no corpo, pensamentos, situações, estratégias usadas, medicamentos, doses e horários. São dados pessoais sensíveis referentes à saúde (LGPD, art. 5º, II).',
      'Preferências do app: horário dos lembretes e se o bloqueio está ligado.',
      'Compra: o pagamento é feito pela Apple App Store ou pelo Google Play. A clínica não recebe seus dados de cartão; recebe apenas relatórios de vendas fornecidos pelas lojas.',
      'O aplicativo não pede cadastro, não cria conta, não usa ferramentas de análise, publicidade ou rastreamento e não coleta localização, contatos, fotos ou identificadores de publicidade.'] },
    { h: '3. Onde os dados ficam', p: [
      'Os registros ficam armazenados na área protegida do aplicativo no seu aparelho e funcionam sem internet. Nada é enviado a servidores da clínica ou de terceiros.',
      'Se a cópia de segurança do aparelho estiver ligada (iCloud ou Google), o próprio sistema pode incluir os dados do app nessa cópia, conforme as configurações e políticas da Apple ou do Google.'] },
    { h: '4. Para que os dados são usados', p: ['Mostrar seus registros, o calendário e os indicadores do humor; sugerir estratégias de regulação emocional; enviar lembretes locais de registro e de medicação, gerados pelo próprio aparelho; gerar o PDF ou o arquivo de backup quando você pedir.'] },
    { h: '5. Base legal e consentimento', p: ['No primeiro uso, o aplicativo pede seu consentimento específico e destacado para registrar dados de saúde (LGPD, art. 11, I). Você pode revogar o consentimento a qualquer momento apagando os dados em Ajustes > Apagar todos os dados ou desinstalando o aplicativo.'] },
    { h: '6. Bloqueio por biometria ou senha', p: ['O bloqueio usa o Face ID, a impressão digital ou a senha do próprio aparelho. A verificação é feita pelo sistema operacional: o aplicativo recebe apenas a resposta "autorizado" ou "não autorizado" e nunca tem acesso aos seus dados biométricos.'] },
    { h: '7. Compartilhamento', p: ['O aplicativo só compartilha informações quando você mesmo exporta o PDF ou o backup e escolhe com quem enviar, por exemplo para o seu psicólogo. A partir daí, o arquivo segue as regras do aplicativo ou da pessoa que o recebeu.'] },
    { h: '8. Por quanto tempo os dados ficam guardados', p: ['Enquanto o aplicativo estiver instalado e você não apagar os registros. Ao apagar os dados ou desinstalar o app, os registros são eliminados do aparelho, exceto cópias que você tenha exportado ou cópias de segurança do sistema.'] },
    { h: '9. Seus direitos (LGPD, art. 18)', p: ['Você pode confirmar a existência de tratamento, acessar, corrigir, exportar e eliminar seus dados diretamente no aplicativo. Para dúvidas ou outros pedidos, escreva para o e-mail de privacidade acima. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).'] },
    { h: '10. Segurança', p: ['Recomendamos manter senha no aparelho, ligar o bloqueio do aplicativo e guardar os arquivos exportados em local seguro. Como os dados não saem do aparelho, a segurança depende também da proteção do próprio celular.'] },
    { h: '11. Crianças e adolescentes', p: ['O aplicativo é destinado a maiores de 18 anos. Adolescentes podem usá-lo com consentimento e acompanhamento do responsável legal e, preferencialmente, de um psicólogo. Não é indicado para crianças.'] },
    { h: '12. Alterações', p: ['Esta política pode ser atualizada. A versão vigente fica disponível no aplicativo e na página da loja, com a data da última atualização.'] },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Termos de Uso',
  updated: '17 de dezembro de 2026',
  intro: 'Ao comprar e usar o Diário das Emoções, você concorda com estes termos. O aplicativo é uma ferramenta de autorregistro e psicoeducação. Ele não é psicoterapia, não faz avaliação psicológica e não dá diagnóstico.',
  sections: [
    { h: '1. O que o aplicativo oferece', p: ['Registro diário de humor, energia, ansiedade, sono, emoções, sinais no corpo e pensamentos; estratégias de regulação emocional baseadas na Terapia Cognitivo-Comportamental (TCC) e na neurociência; calendário e indicadores do humor; checklist e lembretes de medicação; exportação em PDF.'] },
    { h: '2. Natureza do serviço e Conselho Federal de Psicologia', p: [
      'O conteúdo foi elaborado sob responsabilidade técnica de Denise Neves, psicóloga, CRP 03/10696, da Clínica Reability, observando o Código de Ética Profissional do Psicólogo (Resolução CFP nº 010/2005) e a Resolução CFP nº 09/2024, que regulamenta o exercício da Psicologia mediado por tecnologias digitais.',
      'Não é atendimento psicológico. Usar o aplicativo não cria vínculo terapêutico com a psicóloga responsável nem com a clínica, e nenhum profissional acompanha os registros feitos no app.',
      'Não é avaliação nem diagnóstico. Os indicadores (regulado, oscilante, rebaixado, elevado) são cálculos simples feitos a partir do que você registra. Eles não usam instrumentos psicológicos padronizados e não substituem a avaliação de um profissional.',
      'Não substitui tratamento. O aplicativo apoia, mas não substitui, o acompanhamento com psicólogo, psiquiatra ou outro profissional de saúde. Recomendamos levar seus registros às sessões e interpretá-los junto com o seu psicólogo.',
      'Sigilo. Coerente com o dever de sigilo previsto no Código de Ética, o aplicativo foi construído para que os registros fiquem somente no seu aparelho (ver Política de Privacidade).'] },
    { h: '3. Situações de crise', p: ['O aplicativo não é um serviço de emergência e não monitora seus registros. Se você estiver em sofrimento intenso ou pensar em se machucar, procure ajuda imediatamente: CVV, Centro de Valorização da Vida, no 188 (gratuito, 24 horas) ou cvv.org.br; SAMU no 192; pronto-socorro mais próximo ou CAPS da sua cidade.'] },
    { h: '4. Medicação', p: ['O checklist e os lembretes ajudam você a lembrar das doses, mas não são orientação médica. Não inicie, altere ou suspenda nenhum medicamento por conta própria; em caso de dúvida ou efeito indesejado, fale com o médico que prescreveu. Lembretes podem falhar se as notificações estiverem desligadas, o aparelho estiver sem bateria ou o sistema limitar o app.'] },
    { h: '5. Compra e licença', p: ['O aplicativo é vendido por valor único, sem mensalidade, pela App Store ou pelo Google Play. A compra dá uma licença pessoal, intransferível e não exclusiva para usar o aplicativo nos aparelhos vinculados à sua conta da loja. Pedidos de reembolso são feitos pela loja onde você comprou, conforme as regras da Apple ou do Google e o Código de Defesa do Consumidor.'] },
    { h: '6. Suas responsabilidades', p: ['Proteger o acesso ao seu aparelho e, se quiser, ligar o bloqueio do aplicativo. Fazer backup dos registros: como os dados ficam só no aparelho, desinstalar o app ou perder o celular sem backup apaga os registros, e a clínica não tem como recuperá-los. Compartilhar o PDF ou o backup apenas com pessoas de sua confiança. Usar o aplicativo apenas para fins pessoais e lícitos.'] },
    { h: '7. Propriedade intelectual', p: ['Textos, estratégias, frases, marca, logotipo e design pertencem à Clínica Reability. Não é permitido copiar, revender ou distribuir o conteúdo sem autorização. Os registros que você faz são seus.'] },
    { h: '8. Limitação de responsabilidade', p: ['Respeitados os direitos garantidos pelo Código de Defesa do Consumidor, a clínica não se responsabiliza por decisões tomadas apenas com base nos indicadores do aplicativo, nem por perda de dados causada por desinstalação, defeito, perda ou troca do aparelho sem backup.'] },
    { h: '9. Atualizações e alterações', p: ['O aplicativo pode receber atualizações de conteúdo e de segurança. Estes termos podem ser alterados, e a versão vigente fica disponível no aplicativo.'] },
    { h: '10. Lei aplicável', p: ['Estes termos seguem as leis brasileiras, incluindo a Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e o Código de Defesa do Consumidor (Lei nº 8.078/1990). Fica eleito o foro do domicílio do consumidor.'] },
    { h: '11. Contato', p: [CONTATO] },
  ],
};
