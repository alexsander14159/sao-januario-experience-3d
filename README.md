# São Januário Experience 3D

Explore a Colina Histórica antes da reforma, compare o campo de dois pontos de vista e simule a escolha de ingressos para Vasco x Botafogo.

**Projeto independente e não oficial.** O jogo, a data, os preços e a disponibilidade são fictícios. A aplicação não aceita pagamentos, não faz reservas e não emite documentos válidos para entrada.

![Vista aérea interativa](docs/estadio.jpg)

[Assistir à demonstração em MP4](docs/demo.mp4) · [Interface móvel](docs/mobile.jpg) · [Ingresso demonstrativo](docs/ingresso.jpg)

## Experiência

- Arraste para orbitar. Use a roda ou pinça para aproximar. Mova o alvo com o botão direito ou com dois dedos. A bússola oculta os marcadores para exploração livre. A seta circular restaura a câmera.
- Toque na arquibancada ou no marcador para ver o campo. Arraste para olhar ao redor. O menu **Ingressos** oferece os mesmos setores em lista.
- Em **Comparar**, escolha dois setores diferentes e use o botão de preço para seguir com um deles.
- Alterne entre sol e lua. Em **História**, abra os pontos no estádio para descobrir a origem do campo, da fachada e da curva.
- Selecione até quatro entradas e imprima o ingresso coletivo ou escolha salvar em PDF no navegador. Os dados ficam apenas na memória da página.

![Iluminação noturna](docs/noite.jpg)
![Visão da arquibancada](docs/visao.jpg)
![Comparação dos setores](docs/comparar.jpg)

## Execução local

Ambiente validado com Node.js 24 e npm 11. Na raiz do repositório, execute

```sh
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Para validar a aplicação, execute

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm run build
npm test
npm run preview
```

O teste inicia seu próprio servidor Vite e usa Chromium com WebGL por software. Ele atualiza as imagens em `docs/`, verifica a navegação, a seleção de perspectivas, o limite mínimo de quantidade, o total de duas entradas VIP e o fluxo alternativo sem WebGL. O tempo de execução depende da aceleração gráfica disponível.

Para publicar na Vercel, importe o repositório GitHub com o preset Vite, comando `npm run build` e saída `dist`. Não são necessários segredos, API ou banco de dados.

## Arquitetura

| Arquivo | Responsabilidade |
| --- | --- |
| `src/App.tsx` | Interface React, seleção, comparação, histórico, tratamento de erros e emissão local |
| `src/data.ts` | Tipos, pontos de câmera, preços e dados históricos |
| `src/Scene.tsx` | React Three Fiber, OrbitControls do Drei, projeção dos marcadores, câmera e iluminação |
| `src/model.ts` | Geometria procedural Three.js e lotes de InstancedMesh por setor |
| `src/textures.ts` | Gramado, marcações e placas desenhados com Canvas 2D |
| `src/style.css` | Tailwind CSS, layout responsivo e impressão |
| `tests.mjs` | Fluxos de ponta a ponta com Playwright |

O Vite separa a cena 3D em um módulo carregado sob demanda. A renderização só avança com interação ou mudança de estado. A comparação usa câmeras independentes com geometrias e materiais compartilhados. A interface usa TypeScript, Framer Motion, Lucide, Manrope e Barlow Condensed.

## Referências e autoria

O conceito de simulação 3D de ingressos foi inspirado na [publicação de Cleber Gressoni sobre La Bombonera](https://lnkd.in/p/dhSwCPPS). Esta implementação tem identidade, modelagem e código próprios, voltados a São Januário.

- [ge · São Januário 90 anos](https://app.globoesporte.globo.com/futebol/times/vasco/sao-januario-90-anos/) — inauguração, mobilização dos torcedores, iluminação e fachada neocolonial.
- [NSC Total · acervo fotográfico e planta original](https://www.nsctotal.com.br/esportes/fotos-antigas-mostram-como-foi-a-construcao-de-um-dos-estadios-mais-historicos-do-brasil) — evolução das arquibancadas e da curva.
- [Mapa do complexo e dos acessos](https://map-of-rio-de-janeiro.com/pdf/stadium-s%C3%A3o-janu%C3%A1rio-map-pdf.pdf) — referências de localização dos setores e da capela.
- [Diego Baravelli · vista aérea de 2016](https://commons.wikimedia.org/wiki/File:Est%C3%A1dio_de_S%C3%A3o_Janu%C3%A1rio_by_Diego_Baravelli.jpg) — registro aéreo do conjunto anterior à reforma.

A geometria, as texturas procedurais e os desenhos simplificados da interface foram produzidos em código. Não há modelos GLB, fotografias ou plantas de terceiros incorporados. Os nomes e símbolos dos clubes pertencem aos respectivos titulares. As fontes são distribuídas via Fontsource sob SIL Open Font License.

## Limitações

A maquete é uma interpretação visual. A escala da fachada, os vãos, as coberturas, a divisão de setores, os acessos e os pontos de vista foram simplificados. Não há levantamento topográfico, entorno urbano, percurso interno ou garantia de visibilidade por assento. O modo livre permite atravessar estruturas. A luz é uma simulação artística, sem calibração fotométrica.

A comparação exige mais memória gráfica por usar dois contextos. Sem WebGL 2 a lista, as informações históricas e a simulação continuam disponíveis, sem perspectivas 3D. O código de barras é decorativo e o identificador local não tem verificação externa.
