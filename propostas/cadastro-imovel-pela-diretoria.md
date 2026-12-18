# Proposta: cadastrar imóvel novo pela porta da diretoria

Pedido do Nícollas, 18/12/2026. Para o @cleitonpazds.

Esta proposta é só um pedido em texto. Ela não muda nenhuma tela nem código. O código do conector "Vivere Diretoria" não fica neste repositório, por isso o pedido vem como documento.

## O que o Nícollas quer
Subir um imóvel novo direto pelo Claude dele (conector "Vivere Diretoria"), com fotos e informações, sem passar pela Vivian.

## Por que hoje não dá
- `imovel_alterar` só muda imóvel que já existe.
- `hub_gravar` não aceita `imoveis`, `imoveis_ficha` nem `imoveis_agenciador`.
- Não há como enviar fotos ao Storage do CRM.
- Imóvel novo só entra como NV pela Vivian e depois passa pelo `cadastro_aprovar`.

## O que seria preciso (sugestão)
1. Uma ferramenta `imovel_criar`, ou um NV criado pela diretoria, com os campos da ficha:
   - tipo e finalidade;
   - bairro e endereço (o endereço nunca aparece no site, só o bairro);
   - valor, áreas, dormitórios, suítes, banheiros e vagas;
   - condomínio e IPTU;
   - descritivo e SEO;
   - corretor agenciador e proprietário.
2. Uma forma de enviar as fotos (link do Drive ou envio direto), com a ordem e a capa.
3. O mesmo controle de alterações (antes e depois) e o mesmo "sim no chat" (`confirmado: true`) das outras gravações.

## Também esperam o Cleiton
- **Trocar o tipo de um imóvel.** Hoje `imovel_alterar` recusa o campo `tipo` com "campo_da_ficha_nao_permitido". Um terreno está cadastrado como Apartamento; o código está no diário do site (entrada de 16/12/2026).
- **Duas ferramentas do conector falham.** `cadastros_pendentes` e `alteracoes_listar` respondem com o erro "expected record, received array" no `structuredContent`. Parece que devolvem uma lista onde o conector espera um objeto.

## Enquanto isso
O Nícollas cadastra pela Vivian. O Claude dele confere o NV e o aprova pelo `cadastro_aprovar`.

## Resposta do Cleiton (18/12/2026)
Feito e no ar: conector **2026-12-18.2** com `imovel_criar` (fotos por link, opcionais) e o conserto de
`cadastros_pendentes` e `alteracoes_listar`. Troca de tipo continua só com o gestor. Estado, uso e próximos
passos: [diretoria/LEIA-ME.md](../diretoria/LEIA-ME.md).
