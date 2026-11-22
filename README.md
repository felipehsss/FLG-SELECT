# FLG Select

Sistema de gestão local para a oficina MN Motors. O aplicativo usa Next.js (App Router) para interface e regras de negócio e PostgreSQL para persistência.

## Rodar no Windows

Tenha Node.js 20.9 ou superior e PostgreSQL instalado. Abra o PowerShell na pasta do projeto e execute:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra [FLG Select local](http://127.0.0.1:3000). No primeiro início, o comando cria e inicia uma instância PostgreSQL do projeto na porta `55432`, aplica o esquema e carrega dados fictícios. O banco fica em `.local/postgres`. Os registros permanecem entre reinícios. O aplicativo e a instância local escutam apenas no endereço de loopback.

| Perfil | E-mail | Senha de demonstração |
| --- | --- | --- |
| Gerente | `gerente@flgselect.local` | `Oficina2026` |
| Funcionário | `funcionario@flgselect.local` | `Oficina2026` |

Os botões na tela de entrada preenchem as credenciais de demonstração. Use o botão de lua ou sol para alternar entre tema claro e escuro.

## Roteiro para a banca

1. Entre como **Funcionário**. Cadastre um cliente e depois vincule um veículo ao cadastro.
2. Em **Ordens de serviço**, abra uma OS, descreva o serviço, informe o prazo e adicione pelo menos um item. A ordem já fica atribuída a esse funcionário.
3. Abra a ordem e mude o status para **Em andamento**. Se for necessário esperar uma peça, passe para **Aguardando peças** e volte a **Em andamento** quando o serviço for retomado.
4. Saia e entre como **Gerente**. Abra a mesma OS, clique em **Editar ordem** e informe o preço dos itens. Finalize a ordem e confira o valor em **Financeiro → Ordens a receber**.
5. Abra a ordem e clique em **Registrar recebimento** para confirmar o pagamento integral. Confira **Pagamentos do período**, o indicador **Recebido no mês** e o histórico do cliente ou veículo.

### Perfis

| Funcionário | Gerente |
| --- | --- |
| Consulta e cadastra clientes e veículos. Vê o nome e o telefone para atendimento. Abre ordens, consulta as atribuídas a ele e muda o status operacional. | Consulta todas as ordens e cadastros. Edita o orçamento e define o responsável. Finaliza ordens, registra o recebimento, consulta o Financeiro e administra as contas da equipe. |

## Comandos locais

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
```

Use `Ctrl+C` para parar o aplicativo. Execute `npm.cmd run db:stop` para parar o PostgreSQL criado pelo projeto e manter os dados no disco. Se o PostgreSQL estiver em outra pasta, informe `$env:FLG_POSTGRES_BIN` com o caminho da sua pasta `bin`. Para usar uma instância PostgreSQL própria, defina `$env:DATABASE_URL` para um banco dedicado ao projeto antes de iniciar. Se a porta `55432` estiver ocupada, defina `$env:FLG_POSTGRES_PORT` antes de iniciar o banco local.
