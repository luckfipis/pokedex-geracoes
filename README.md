# Pokédex por geração

Pokédex em português em que cada Pokémon aparece **no aparelho da época em que foi lançado**, com um jogo diário de adivinhação e um montador de times competitivos.

[Abrir o site](https://luckfipis.github.io/pokedex-geracoes/)

![Tela de abertura com três portas: Pokédex, Jogo e Times](docs/menu.png)

| No computador | No celular |
|---|---|
| ![Charizard na Pokédex vermelha de Kanto, em tons de verde](docs/aparelho.png) | ![Lista da Pokédex no celular, uma região por vez](docs/celular.png) |

## O que tem

- **Pokédex:** 1025 Pokémon com busca e filtros, cada um mostrado no aparelho da região em que estreou, com a imagem e o grito da época ou atuais.
- **Jogo:** adivinhe o Pokémon do dia nos modos Clássico, Silhueta e Descrição, ou jogue no modo livre, com 5 chances por partida. Durante o modo Descrição a Pokédex fica embaralhada até a pessoa acertar.
- **Times:** escolha de zero a cinco Pokémon e receba um time completo para as duplas do Pokémon Champions, com a explicação de cada escolha.

No celular, até 760 px de largura, as páginas mudam de estrutura: abas embaixo, uma região por vez e busca em tela cheia.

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
| `npm run data:meta` | Baixa as estatísticas de duplas do mês passado (ou `-- 2026-12` para escolher o mês) |
| `npm run data:thumbs` | Cria as imagens leves que faltarem em `public/thumbs` e `public/art` |
| `npm run data:check` | Confere as descrições em português |

Os downloads da Pokédex ficam guardados em `.cache/`. Apague essa pasta antes de `data:dex` para buscar tudo de novo.

Se o jogo mudar de regulamento, troque `FORMAT` em `scripts/fetch-meta.ts` e acrescente o nome do formato em `FORMATS`, em `src/pages/TeamPage.tsx`.

A cada envio para `main`, o GitHub testa e publica o site (`.github/workflows/publicar.yml`). Em outra hospedagem, o servidor precisa responder com `index.html` em endereços como `/jogo/classico`.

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
