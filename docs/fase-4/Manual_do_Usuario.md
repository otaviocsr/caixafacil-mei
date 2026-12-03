# Manual do Usuário — CaixaFácil MEI

**Macro Entrega 4 · Versão 1.0.0**

| Informação acadêmica | Identificação |
|---|---|
| Instituição | Unifacisa |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Projeto Integrador – Vibe Coding |
| Professor | Jeremias Araújo |
| Integrantes | Otávio César Almeida Mendes e Gabriel Davi Rocha Nobelino |
| Projeto | CaixaFácil MEI |
| Data de entrega | 03/12/2026 |

**Aplicação publicada na Vercel.** [Acessar o CaixaFácil MEI](https://caixafacil-mei.vercel.app/)

Todos os nomes de negócios, descrições e valores usados nos exemplos são fictícios. As indicações de captura abaixo marcam os lugares onde as imagens das telas devem entrar no PDF.

## 1. Apresentação do sistema

O CaixaFácil MEI ajuda você a acompanhar o dinheiro do seu negócio. Registre o que já recebeu ou pagou, anote as contas que ainda estão em aberto e acompanhe o saldo do mês e o faturamento do ano.

| Se aconteceu isto | Use |
|---|---|
| O dinheiro de uma venda já entrou | **Receita** |
| Você já pagou por um produto ou serviço | **Despesa** |
| Você tem um valor que ainda vai pagar ou receber | **Contas** |
| Você pagou ou recebeu uma conta já cadastrada | **Dar baixa** na própria conta |

## 2. Requisitos para utilização

- Computador ou celular com um navegador atualizado e acesso à internet.
- Endereço oficial do CaixaFácil MEI. [Abrir a aplicação](https://caixafacil-mei.vercel.app/)
- Um endereço de e-mail e uma senha de pelo menos oito caracteres para criar sua conta.

## 3. Como acessar a aplicação

1. Abra o navegador do computador ou do celular.
2. Abra a página oficial do CaixaFácil MEI. [Acessar a aplicação](https://caixafacil-mei.vercel.app/)
3. Na tela de entrada, use **Entrar** se já tiver cadastro ou **Criar conta** se for o seu primeiro acesso.

**Captura C01** — Tela de login sem sessão, mostrando **E-mail**, **Senha**, **Entrar** e o link **Criar conta**. Deixe os campos vazios.

## 4. Como criar uma conta

1. Na tela de entrada, escolha **Criar conta**.
2. Preencha **Nome** e **E-mail**.
3. No campo **Senha**, escolha uma senha de pelo menos oito caracteres. Digite a mesma senha em **Confirmar senha**.
4. Leia o aviso de privacidade exibido abaixo dos campos.
5. Clique ou toque em **Criar conta**. Se aparecer uma mensagem em um campo, corrija o dado e tente novamente.
6. Ao concluir, você será levado ao **Início**. Se a aplicação pedir que você entre, use **Entrar** com o e-mail e a senha que acabou de cadastrar.

**Captura C02** — Tela **Criar conta**, com os quatro campos, o aviso de privacidade e o botão **Criar conta**. Use campos vazios ou um nome e e-mail fictícios, com os campos de senha vazios.

## 5. Como realizar login e logout

1. Na tela de entrada, preencha **E-mail** e **Senha** e selecione **Entrar**.
2. Confira a saudação na tela **Início** para saber se está usando a conta certa.
3. Ao terminar, selecione **Sair** no menu. A aplicação volta à tela de entrada.

Se o e-mail ou a senha estiverem incorretos, confira a digitação. Após muitas tentativas seguidas, aguarde a janela de bloqueio de 15 minutos antes de tentar novamente.

## 6. Conhecendo a interface e os menus

No computador, o menu fica na lateral. No celular, fica na parte inferior.

| Item do menu | O que você encontra |
|---|---|
| **Início** | Saldo e movimentações do mês, contas em aberto, atalhos e resumo do limite anual. |
| **Lançamentos** | Receitas e despesas, filtros, totais, edição e exclusão de lançamentos avulsos. |
| **Contas** | Contas **A pagar** e **A receber**, valores em aberto e baixa. |
| **Meu MEI** | Faturamento acumulado e comparação com o limite do ano consultado. |
| **Sair** | Encerramento da sessão. |

## 7. Utilização do dashboard financeiro

1. Abra **Início**. O sistema mostra o mês atual.
2. Em **Mês do resumo**, selecione outro mês se quiser consultar um período anterior.
3. Leia **Receitas**, **Despesas** e **Saldo do mês**. Por exemplo, com R$ 500,00 em receitas e R$ 180,00 em despesas no período, o saldo será R$ 320,00. Quando as despesas superam as receitas, aparece a indicação **Saldo negativo**.
4. Em **Próximas contas**, confira os valores que ainda estão em aberto e use **Ver contas** para consultar a lista. Essas contas só entram no saldo depois da baixa.
5. Consulte **Limite anual do MEI** para ver o resumo do ano corrente. Para consultar outro ano, use **Ver Meu MEI**.

Quando o mês estiver vazio, use **+ Receita** ou **+ Despesa** para começar. Se a tela não carregar e aparecer **Tentar novamente**, selecione essa opção após conferir sua conexão.

**Captura C03** — **Início** no computador, com menu lateral, **Mês do resumo**, saldo, receitas, despesas, **Próximas contas**, resumo anual e os atalhos **+ Receita** e **+ Despesa**. Use um mês com dados fictícios.

## 8. Como cadastrar receitas

1. Em **Início**, selecione **+ Receita**. Você também pode abrir **Lançamentos** e selecionar **+ Novo lançamento**.
2. No formulário **Nova receita**, confirme **Receita** em **Tipo**.
3. Em **Valor em reais**, digite um valor maior que zero com até duas casas decimais, como `150,00`.
4. Em **Data**, selecione o dia em que o dinheiro entrou. A data começa preenchida com o dia atual. Para um recebimento futuro, cadastre uma conta **A receber**.
5. Em **Categoria**, selecione uma opção, como **Vendas**. Em **Descrição (opcional)**, você pode escrever “Venda de produtos”.
6. Selecione **Salvar**. Na lista, confira a mensagem **Receita registrada.** Se escolheu uma data de outro mês, ajuste o filtro **Mês**.

**Captura C04** — Formulário **Nova receita** preenchido com R$ 150,00, categoria **Vendas**, uma data permitida e descrição fictícia, antes de selecionar **Salvar**.

## 9. Como cadastrar despesas

1. Em **Início**, selecione **+ Despesa**. Se abriu pelo botão **+ Novo lançamento** em **Lançamentos**, escolha **Despesa** em **Tipo**.
2. No formulário **Nova despesa**, preencha **Valor em reais**, por exemplo `45,00`.
3. Em **Data**, indique o dia em que você fez o pagamento. Para um pagamento futuro, cadastre uma conta **A pagar**.
4. Em **Categoria**, escolha uma opção, como **Transporte**. Se desejar, preencha **Descrição (opcional)** com “Entrega de pedido”.
5. Selecione **Salvar** e confira a mensagem **Despesa registrada.**

**Captura C05** — Formulário **Nova despesa** preenchido com R$ 45,00, categoria **Transporte**, uma data permitida e descrição fictícia, antes de salvar.

## 10. Como consultar, filtrar, editar e excluir lançamentos

**Consultar e filtrar**

1. Abra **Lançamentos**. A lista começa no mês atual e mostra primeiro os registros mais recentes.
2. Use **Mês**, **Tipo** e **Categoria** para limitar a consulta. Em **Tipo**, selecione **Todos**, **Receitas** ou **Despesas**. Em **Categoria**, use **Todas** para voltar a ver todas as categorias do tipo selecionado.
3. Leia os totais de **Receitas** e **Despesas**. Eles somam todos os itens que correspondem aos filtros, inclusive os de outras páginas.
4. Se a lista tiver mais de 20 resultados, use **Próxima** ou **Anterior** para navegar entre as páginas.

**Editar ou excluir**

1. Encontre o lançamento avulso na lista e selecione **Editar** para corrigir os dados. Confira a tela **Editar lançamento** e selecione **Salvar**.
2. Para remover um lançamento avulso, selecione **Excluir**. Na janela **Excluir lançamento?**, confira a descrição e o valor e escolha **Excluir** para confirmar ou **Cancelar** para voltar.
3. Verifique o resultado na lista e nos totais. A exclusão confirmada é permanente.

Os registros identificados como **Vinculado a uma conta** foram gerados por baixa e ficam protegidos contra edição e exclusão direta.

**Capturas C06–C08** — C06, tela **Lançamentos** com filtros ativos, totais e mais de 20 registros fictícios correspondentes, mostrando **Anterior**, **Próxima** e o número da página. C07, **Editar lançamento** com os campos preenchidos. C08, janela **Excluir lançamento?** aberta sobre um registro fictício avulso.

## 11. Como cadastrar contas a pagar

1. Abra **Contas**, selecione **A pagar** e depois **+ Nova conta**.
2. Em **Tipo**, confirme **A pagar**.
3. Preencha **Descrição**, por exemplo “Compra de embalagens”, e **Valor em reais**, como `200,00`.
4. Escolha o **Vencimento** e selecione uma **Categoria** de despesa, como **Matéria-prima e mercadorias**.
5. Selecione **Salvar conta**. Na aba **A pagar**, confira o estado **Aberta** e o **Total em aberto**.

**Captura C09** — Formulário **Nova conta**, com **A pagar** selecionado, descrição fictícia, R$ 200,00, vencimento e categoria de despesa.

## 12. Como cadastrar contas a receber

1. Abra **Contas**, selecione **A receber** e depois **+ Nova conta**.
2. Em **Tipo**, confirme **A receber**.
3. Preencha **Descrição**, por exemplo “Venda a prazo”, e **Valor em reais**, como `700,00`.
4. Escolha o **Vencimento** e uma **Categoria** de receita, como **Vendas**.
5. Selecione **Salvar conta**. Confira a conta na aba **A receber**. O valor fica em aberto até você registrar o recebimento.

**Capturas C10–C11** — C10, formulário **Nova conta**, com **A receber** selecionado, valor e categoria de receita. C11, lista **Contas** na aba **A receber**, com pelo menos uma conta **Aberta**, **Total em aberto** e o botão **Dar baixa** visíveis.

## 13. Como realizar a baixa de uma conta

Dar baixa significa registrar que você já pagou ou já recebeu um valor.

1. Em **Contas**, abra **A pagar** ou **A receber** e encontre a conta **Aberta**.
2. Selecione **Dar baixa**. A janela vai mostrar **Confirmar pagamento?** ou **Confirmar recebimento?**.
3. Confira a descrição e o valor. Selecione **Confirmar baixa** se está correto ou **Cancelar** para voltar.
4. Confira a mensagem **Baixa registrada. O lançamento já está disponível.** A conta passa a mostrar **Baixada em** com a data da baixa.
5. Abra **Lançamentos** para conferir a despesa ou receita criada com a data de hoje. Uma conta baixada gera um único lançamento. Registre o pagamento ou recebimento pela própria conta para evitar uma duplicidade manual.

**Capturas C12–C13** — C12, confirmação de baixa aberta em uma conta fictícia, com **Cancelar** e **Confirmar baixa**. C13, lista **Lançamentos** após a baixa, mostrando o registro criado e o texto **Vinculado a uma conta**.

## 14. Como acompanhar o faturamento anual na área Meu MEI

1. Selecione **Meu MEI** no menu ou **Ver Meu MEI** no **Início**.
2. Em **Ano de referência**, informe o ano com quatro dígitos e selecione **Consultar**.
3. Confira **Faturamento acumulado em**, o percentual usado, a barra e a indicação **Marco de atenção: 80%**. Quando o ano tem um limite, o cartão também mostra **Limite anual** e **Valor restante**.

O faturamento é a soma das receitas registradas no ano inteiro. Contas a receber em aberto ficam fora da soma até a baixa, e as despesas não diminuem o faturamento. Se o ano não tiver limite configurado, a página mostra o faturamento e o aviso de que o limite daquele ano ainda não está configurado.

**Captura C14** — **Meu MEI** com **Ano de referência** preenchido e o cartão anual em **Situação normal**. Mostre o faturamento, o percentual, a barra e o marco de atenção, o limite e o valor restante.

## 15. Interpretação dos alertas de faturamento

| Mensagem | Quando aparece | O que fazer |
|---|---|---|
| **Situação normal** | Abaixo de 80% do limite | Continue anotando as receitas e acompanhando o total. |
| **Atenção** | A partir de 80% e abaixo de 100% | Acompanhe as próximas receitas e planeje os próximos meses. |
| **Situação crítica** | Ao atingir ou ultrapassar 100% | Procure orientação de um contador ou consulte o Portal do Empreendedor. |

Exemplo de leitura na aplicação para 2026, com o parâmetro de R$ 81.000,00. Um faturamento fictício de R$ 64.800,00 aparece em **Atenção**. Um faturamento de R$ 81.000,00 aparece em **Situação crítica**. Acima do limite, o valor restante fica zerado e o percentual pode passar de 100%. A barra fica cheia. Os sinais em **< 80,00%**, **< 100,00%** e **> 100,00%** indicam de qual lado do marco está o valor, mesmo quando as duas casas decimais ficam iguais às do marco.

**Capturas C15–C17** — C15, **Meu MEI** em **Atenção** com 80% ou mais e abaixo de 100%. C16, **Situação crítica** acima de 100%, com o **Valor restante** zerado. C17, consulta de um ano sem limite configurado mostrando a mensagem correspondente. Monte os cenários com dados fictícios em ambiente autorizado.

## 16. Utilização pelo celular

1. Abra o endereço oficial no navegador do celular e entre na sua conta.
2. Use o menu na parte inferior para mudar de tela.
3. Role a página para ver formulários e listas. Ao digitar valores, use a vírgula para separar os centavos, como em `45,00`.
4. Se estiver em um aparelho compartilhado, use **Sair** antes de fechar a página.

**Captura C18** — **Início** no celular em largura de 320 px, com menu inferior legível e atalhos visíveis. Use dados fictícios.

## 17. Dúvidas frequentes

**Por que o botão de salvar não avançou?** Confira os campos obrigatórios. Use um valor maior que zero, com até duas casas decimais, selecione uma categoria do tipo escolhido e confira a data.

**Por que o novo lançamento sumiu da lista?** Confira **Mês**, **Tipo** e **Categoria**. Um lançamento de outro mês ou tipo fica fora do filtro.

**Por que uma conta em aberto não mudou meu saldo?** O saldo considera o que já foi recebido ou pago. A baixa da conta gera o lançamento que entra na conta do mês.

**Posso mudar ou apagar um lançamento feito pela baixa?** A lista identifica esses registros como **Vinculado a uma conta**. A versão 1.0.0 bloqueia alterações diretas nesses registros e não oferece estorno.

**Esqueci a senha. O que faço?** Confira primeiro se está usando o e-mail correto. A versão 1.0.0 não oferece recuperação automática de senha.

**O saldo do mês e o faturamento anual são a mesma coisa?** O saldo mensal desconta as despesas. O faturamento anual soma as receitas do ano.

## 18. Limitações conhecidas e cuidados com os dados

- O CaixaFácil MEI registra informações. Ele não faz pagamentos, não se conecta ao banco e não emite notas fiscais nem guias DAS.
- Use **Meu MEI** para acompanhamento gerencial. A aplicação não calcula a proporcionalidade do limite no ano de abertura e não substitui apuração fiscal ou orientação contábil.
- A versão 1.0.0 usa categorias padrão e não oferece criação de categorias nem exportação CSV.
- Mantenha uma senha própria para o sistema, confira o endereço antes de entrar e use **Sair** em aparelhos compartilhados.
- Use dados fictícios em demonstrações e capturas. Mantenha senhas, dados pessoais e informações reais de clientes fora das imagens.

## 19. Considerações finais

Registre receitas e despesas quando acontecerem. Para valores que ainda vão entrar ou sair, use **Contas** e faça a baixa quando receber ou pagar. Confira **Início** para acompanhar o resultado do mês e **Meu MEI** para acompanhar as receitas do ano.
