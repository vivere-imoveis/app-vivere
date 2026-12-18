---
name: captei-busca-diretoria
description: Busca o proprietário de um imóvel no Captei pela extensão Claude in Chrome e registra a consulta no HUB VIVERE pelo conector Vivere Diretoria. Usar quando um diretor da Vivere pedir dono pelo Captei, Capcoin, unidade ou pedido de Captei da Vivian.
---

# Captei pela diretoria (Claude do diretor + conector Vivere Diretoria)

Versão para o Claude dos diretores da Vivere (Nícollas, William, Deivis, Luciano). Mesmo método do Claude do
Cleiton, com duas diferenças: o registro vai ao HUB pelo conector **Vivere Diretoria** (`hub_ler`, `hub_gravar`) e
a resposta ao corretor vai em texto pelo `concluir_pedido`. Criada em 18/12/2026.

## Regras que não mudam
- **Capcoin é dinheiro.** Cada "Ver dados" gasta 1 Capcoin. Antes de cada um, mostre à pessoa a unidade, o custo
  e o saldo e só clique depois do sim dela no chat. Com saldo 0, pare: a recarga é com o Deivis ou o Cleiton.
- **Login e senha são sempre da pessoa.** O Claude nunca digita senha nem resolve o captcha (Cloudflare) e nunca
  abre arquivo de senhas. A conta do Captei da Vivere é uma só para todos: quando
  alguém entra em outro aparelho, a sessão dos outros cai. Avise isso antes de pedir o login.
- **Só pela tela.** Nunca extrair token nem chamar endereço interno do Captei (fere os termos e pode bloquear a conta).
- **O Captei não guarda o resultado.** Reabrir "Ver dados" cobra de novo. Por isso toda consulta termina registrada
  no HUB na hora, antes de abrir a próxima unidade.
- **Pedido de corretor** só com autorização de diretor. O diretor que está usando o Claude pode autorizar.
- **LGPD:** dados de terceiro, uso restrito à captação pela Vivere. Não colar em grupo nem fora da equipe.
- Não clicar em "Validar Whatsapp", "Enviar Whatsapp" nem "Salvar Dados" sem pedido.

## Passo a passo
0. **Base primeiro.** `hub_ler` com `colecao: "captei_consultas"` e `limite: 500`; procure pelo **endereço** (rua +
   número) e pela unidade nos `dados` (campos `endereco_resolvido`, `unidade`, `unidades_do_endereco`). Já existe →
   devolva o registro, sem abrir o Captei. Leia também `hub_ler` `colecao: "controle"`, `doc_id: "captei_saldo"`.
1. **Resolver o endereço.** Link do Maps: abra numa aba nova, leia rua, número e CEP e feche a aba. Nome que parece
   rua pode ser o condomínio. Anúncio de portal: leia o anúncio para tirar condomínio, andar e áreas.
2. **Abrir o Captei** no Chrome da pessoa (`tabs_context_mcp`, aba nova): `https://app.captei.com.br/painel/cliente/consumo-cliente`.
   Caiu em `/painel/login`: peça o login e reconfira a cada 10 s, por até 5 minutos.
3. **Buscar (grátis).** No campo "Digite um endereço…", digite **só o logradouro**, escolha a sugestão certa (bairro
   e CEP), ponha o número no campo "Número" e clique na lupa. Número que não aparece: na página "Busca de
   proprietários", Número 1 e Número fim 9999, e leia a rua inteira antes de perguntar.
4. **Ler a lista** (grátis) com `get_page_text`: cada unidade traz o primeiro nome do dono e o complemento. Guarde a
   lista inteira. Acima de 500 linhas, procure a unidade pelo campo Complemento da página de busca.
5. **Unidade ambígua** ("1º andar", "de frente", "cobertura", unidade não confirmada): mostre as candidatas e
   pergunte qual abrir. Pedido da Vivian com dúvida: `pedir_complemento` ao corretor. Cada unidade costuma ter 2
   titulares: abra só o 1º e avise.
6. **Abrir os dados** (pago): conferir de novo a base (passo 0) → mostrar custo e saldo → sim da pessoa → "Ver dados"
   → "Sim, estou ciente!".
7. **Copiar antes de fechar o quadro.** Texto do quadro por JavaScript, na aba Telefones e depois na aba E-mails:
   ```javascript
   const d=[...document.querySelectorAll('.modal.show,[role=dialog]')].find(e=>/Dados do propriet/.test(e.innerText)); d.innerText
   ```
   Tire também um print (`computer` screenshot) de cada aba para a pessoa ver no chat.
8. **Saldo depois** (canto superior direito: disponíveis e bloqueados) e o nº da busca no "Histórico de consultas"
   (1ª linha, coluna #).
9. **Registrar no HUB** com `hub_gravar` (mostre o registro, `confirmado: true` só depois do sim):
   - `{acao: "set", colecao: "captei_consultas", doc_id: "AAAAMMDD-rua-numero-uUNIDADE"}` (minúsculas, sem
     acento, hífens; ex.: `20261218-av-buzios-430-u101`), `dados` com: `data_consulta` (ISO com -03:00),
     `solicitante`, `canal` (ex.: "Claude do Nícollas" ou "Vivian (pedido de Captei)"), `executado_por`
     ("Claude do <diretor>, Chrome"), `aprovado_por`, `conta_captei` (copie de um registro anterior),
     `capcoins_gastos`, `capcoins_saldo_apos`, `pedido_original`, `link_maps`, `endereco_resolvido`, `condominio`,
     `unidade`, `inscricao_imobiliaria`, `proprietario` {nome, idade, possivel_obito, telefones[],
     telefones_validados_whatsapp, emails[]}, `unidades_do_endereco` [{unidade, primeiro_nome, consultada}],
     `texto_captei` (o texto copiado no passo 7), `busca_registrada_captei_id`, `pedido_vivian` (número, ou vazio),
     `observacoes`, `status_retorno_corretor` ("pendente"), `arquivo_pdf` (null: a ficha em PDF é feita pelo
     Claude do Cleiton quando ele pedir).
   - Na mesma chamada, `{acao: "update", colecao: "controle", doc_id: "captei_saldo", dados: {capcoins_disponiveis,
     capcoins_bloqueados, atualizado_em, atualizado_por}}`. A Vivian lê esse saldo para avisar os corretores.
   - Busca sem resultado também se registra (proprietario vazio e o motivo nas observações).
10. **Retorno ao solicitante.**
    - Pedido da Vivian: `concluir_pedido` com o resultado em texto (condomínio, endereço, unidade, inscrição, nome,
      idade, telefones e e-mails, com o aviso de que os telefones não foram validados). Não escreva o saldo: a
      Vivian acrescenta sozinha. Depois, `hub_gravar` update com `status_retorno_corretor: "enviado"` e
      `print_enviado` {em, pedido, anexo: null, situacao: "dados enviados em texto pelo concluir_pedido"}.
    - Pedido direto do diretor: mostre o resultado no chat.
11. **Fechar a aba do Captei** (e a do Maps, se ficou aberta) ao terminar.

## Telefones que não batem
Não gaste outro Capcoin. Avise o Cleiton: o plano B (ficha do CPF no Alude, certidão da Prefeitura) é feito pelo
Claude dele.

## Erros a evitar
- Fechar o quadro sem copiar o texto: o dado se perde e reabrir cobra.
- Abrir "Ver dados" sem conferir `captei_consultas` antes.
- Buscar pelo nome do condomínio como se fosse rua.
- Abrir várias unidades sem perguntar quando o pedido é ambíguo.
- Deixar o registro para o fim num lote: cada unidade fecha (texto copiado, registro no HUB) antes da seguinte.
