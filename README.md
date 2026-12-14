# Pokédex

Site em português com três partes:

- **Pokédex:** 1025 Pokémon com busca, filtros, descrição, atributos, fraquezas e evoluções.
- **Jogo:** adivinhe o Pokémon do dia nos modos Clássico, Silhueta e Descrição, ou jogue à vontade no modo livre.
- **Times:** escolha de zero a cinco Pokémon e receba um time completo para as duplas do Pokémon Champions, com a explicação de cada escolha.

Não há servidor nem login. O progresso do jogo fica salvo no navegador.

## Rodar

```powershell
npm install
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes |
| `npm run build` | Gera a versão final em `dist/` |
| `npm run preview` | Abre a versão final |
| `npm run data:dex` | Baixa de novo os dados da Pokédex |
| `npm run data:meta -- 2026-12` | Baixa as estatísticas de duplas do mês indicado |
| `npm run data:check` | Confere as descrições em português |

Os downloads ficam guardados em `.cache/`. Apague essa pasta antes de atualizar, para buscar também golpes e formas novas.

Ao publicar, o servidor precisa responder com `index.html` em endereços como `/jogo/classico`. É a opção "single page application" da maioria das hospedagens.

## Como o time é escolhido

O montador não usa modelo de linguagem. Ele compara milhares de combinações e dá uma nota de 0 a 100:

| Parte | Peso | O que mede |
|---|---|---|
| Parceria | 35% | Quanto os Pokémon andam juntos acima do esperado |
| Uso | 30% | Quanto cada um aparece no formato |
| Ataque | 15% | Tipos atingidos com dano dobrado |
| Defesa | 10% | Equilíbrio entre fraquezas e resistências |
| Funções | 10% | Fake Out, velocidade, apoio e proteção |

Golpes, itens, naturezas e pontos são os mais usados por jogadores. A nota mede afinidade com o que se joga hoje e não garante vitória.

## Fontes

- [PokéAPI](https://pokeapi.co): espécies, evoluções, descrições em inglês e imagens.
- [Smogon](https://www.smogon.com/stats/): estatísticas de uso.
- [Pokémon Showdown](https://pokemonshowdown.com): dados de formas, golpes e itens.
- As descrições em português foram traduzidas para este projeto e não são oficiais.

Projeto de fã, sem vínculo com Nintendo, Game Freak, Creatures ou The Pokémon Company. Pokémon e seus nomes são marcas dessas empresas.
