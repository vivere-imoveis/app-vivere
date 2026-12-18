# Diretoria: o que o Claude de cada diretor deve ler primeiro

Pasta mantida pelo Cleiton para o Claude dos diretores (Nícollas, William, Deivis, Luciano) que usam o conector
**Vivere Diretoria**. Aqui ficam o estado das construções pedidas pela diretoria, os próximos passos e as skills
para instalar. Nada de dados pessoais, senha ou chave: este repositório é público.

Claude da diretoria: ao abrir esta pasta, siga a seção **Próximos passos** abaixo, na ordem, e marque o que fizer
abrindo uma proposta (pull request) que atualiza este arquivo.

## Estado em 18/12/2026

### 1. Cadastro de imóvel novo pelo conector (`imovel_criar`) — NO AR
Pedido do Nícollas no PR #51 ([propostas/cadastro-imovel-pela-diretoria.md](../propostas/cadastro-imovel-pela-diretoria.md)).
- O conector está na versão **2026-12-18.2** (peça ao Claude: `quem_sou_eu`, campo `versao`).
- `cadastros_pendentes` e `alteracoes_listar` foram consertados (a lista agora vem como `{ itens: [...] }`).
- Ferramenta nova **`imovel_criar`**: cria o NV no painel do corretor agenciador, na fila normal; depois se aprova
  com `cadastro_aprovar`. Sem `confirmado: true` ela devolve só a prévia.
- **Fotos:** links `https` de cada foto, na ordem (a 1ª é a capa). Do Google Drive: o link do **arquivo** (não da
  pasta), compartilhado como "qualquer pessoa com o link". Só JPEG ou PNG (foto do iPhone em HEIC é recusada:
  exporte como JPEG). Até 40 fotos e 15 de lazer. **Fotos são opcionais:** dá para criar o NV sem fotos e
  subir as fotos depois pelo app, no painel do agenciador.
- **Trocar o tipo** de um imóvel (ex.: Apartamento que é Terreno) **não** foi dado ao conector: continua só pelo
  botão do gestor (Cleiton).

**O que aconteceu na 1ª tentativa (18/12, 18h21–18h27):** pelos registros do servidor, o Claude do Nícollas
recebeu a lista de ferramentas (com `imovel_criar`) mas só fez leituras do HUB (`hub_colecoes` e `hub_ler`).
Não houve nenhuma chamada a `imovel_criar` e nenhum erro. Ou seja, o Claude não usou a ferramenta.

### 2. Captei pelo Claude da diretoria — PRONTO (falta instalar a skill)
- O conector já lê e grava `captei_consultas` e `controle/captei_saldo` do HUB (`hub_ler` e `hub_gravar`).
- A skill [skills/captei-busca-diretoria/SKILL.md](skills/captei-busca-diretoria/SKILL.md) ensina o método: base
  primeiro, busca grátis pela tela, "Ver dados" só com o sim do diretor (Capcoin é dinheiro), registro no HUB e
  resposta ao corretor pelo `concluir_pedido`.
- Precisa da extensão **Claude in Chrome** no computador do diretor e do login do Captei feito pela própria pessoa.
- Hoje o Captei está **sem créditos** (saldo 0): só buscas grátis até a recarga.

## Próximos passos (Claude do Nícollas)
1. **Responder ao Cleiton** (pela Vivian, WhatsApp ou PR), para fechar o diagnóstico do cadastro:
   - o que o Nícollas pediu ao Claude e o que ele respondeu (print);
   - se, em Configurações › Conectores › Vivere Diretoria, a ferramenta "Cadastrar imóvel novo (NV)" está ligada;
   - onde estão as fotos do imóvel (celular, WhatsApp ou pasta do Drive).
2. **Testar o cadastro com a prévia:** peça ao Claude "cadastre este imóvel pelo `imovel_criar`" com a ficha e,
   se houver, os links das fotos. Confira a prévia (agenciador, ficha, o que falta) antes do sim. Se der erro,
   copie a mensagem de erro exata para o Cleiton.
3. **Instalar a skill do Captei:** baixe a pasta `diretoria/skills/captei-busca-diretoria/` (ou o .zip que o
   Cleiton mandou), compacte a pasta em .zip se precisar e suba em Configurações › Skills do Claude. Confira que a
   extensão Claude in Chrome está instalada e logada.
4. **1ª busca de teste no Captei** só grátis (sem "Ver dados"), para conferir que o Claude acha a lista de unidades
   e lê a base `captei_consultas` antes.
5. Qualquer conserto no código do ecossistema: proposta (pull request) aqui, como no PR #51. O Cleiton recebe o
   aviso na abertura e na mescla.
