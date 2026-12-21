# Calculadora

Versão estática da calculadora, pronta para publicação no GitHub Pages.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. Em **Settings > Pages**, selecione **Deploy from a branch**, escolha a branch principal e a pasta `/ (root)`.
4. Abra a URL fornecida pelo GitHub.

O arquivo `index.html` é a entrada do site. O manifesto PWA usa o nome **Calculadora** e os números exibem pontos como separadores de milhares, por exemplo `123.456.789`.

## Modos secretos

Digite um número e toque no relógio para salvar o número e selecionar o truque clássico. O ícone da calculadora no canto superior direito configura esse mesmo truque com a data e a hora locais atuais, concatenadas como dia, mês, ano com dois algarismos e hora/minuto em formato de 24 horas. O ano é omitido se a combinação ultrapassar nove algarismos. Antes de tocar no ícone, digite um único algarismo de `1` a `9` para adiantar o alvo em essa quantidade de minutos. Digite um número e toque no botão `+/-` para salvar o número e selecionar o novo truque do botão `+`. O número e o último modo escolhido permanecem salvos mesmo depois de fechar o aplicativo, até o truque ser concluído.

Uma pressão longa no botão `,` revela temporariamente o número salvo. Uma pressão curta na vírgula seleciona o ranking de celebridades (1 a 50) e não insere mais um separador decimal. No modo novo, um número já digitado pode permanecer visível; toque em `+`, digite o número do espectador e pressione `=` para concluir. Nesse momento, a expressão é ajustada para que o resultado seja o número configurado e, após a conclusão, a configuração é removida automaticamente. O `AC` funciona somente como limpeza normal. Uma pressão longa no botão de apagar faz o reset completo e remove a configuração salva.



### Celebridades

Digite o ranking (1–50) e toque brevemente na vírgula. O visor volta a zero e uma consulta sem cache é feita à aba Final da planilha pública autorizada. A mão do relógio fica às 12h durante a consulta, às 9h quando o alvo está pronto e às 3h em caso de falha. Não há fallback para dados antigos; repita a seleção se necessário. O alvo é composto pelas postagens, pela parte inteira dos seguidores em milhões e pelo número de contas seguidas, concatenados nessa ordem. Não são carregadas imagens.

O modo clássico funciona como antes: faça duas operações encadeadas com igual, siga a indicação do sinal, toque quantas vezes o indicador de quantidade pedir e finalize com igual. Para 10 dígitos, o pontinho fica no zero; de 11 a 15, ficam dois pontinhos (zero e o algarismo das unidades). Segure a vírgula por 700 ms para conferir o alvo. A consulta é feita a cada nova seleção, não em segundo plano. O alvo de celebridade não é persistido entre sessões, para evitar reutilização de um dado desatualizado. Os outros modos mantêm sua persistência normal.

Não será indicada uma força quando a diferença não couber na precisão suportada ou não alcançar exatamente o alvo.
