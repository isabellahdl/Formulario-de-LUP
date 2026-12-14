# Power Automate – Recebimento automático das LUPs

## O que o fluxo vai fazer

Toda vez que alguém enviar uma LUP pelo Forms, o fluxo faz sozinho:

```
Colaborador envia a LUP no Forms
        │
        ▼
① Registra a LUP numa lista do SharePoint "Controle de LUPs"
   (com número de protocolo, link do anexo e status)
        │
        ▼
② Qual o tipo?
   ├── Básica / Problema ──► pede APROVAÇÃO ao líder (e-mail + Teams)
   │                          ├─ Aprovou  → status "Aprovada – liberada p/ treinamento"
   │                          └─ Reprovou → status "Reprovada" + comentário
   │
   └── Melhoria ──────────► avisa o GA por e-mail
                              status "Aguardando GA encaminhar"
        │
        ▼
③ Envia e-mail ao colaborador: "Recebemos sua LUP – protocolo LUP-15"
   (e outro quando o líder aprovar ou reprovar)
```

O GA acompanha tudo pela lista do SharePoint e, no 5º dia útil, filtra o mês e formaliza ao Pilar ET.

**Licença:** só usa conectores padrão (Forms, SharePoint, Outlook, Aprovações), que já vêm no Microsoft 365. Não precisa de licença premium.

---

## Antes de começar: 2 ajustes no Forms

1. **Troque a pergunta "Líder imediato" por "E-mail do líder imediato".**
   O Power Automate precisa do e-mail para mandar a aprovação. Duas opções:
   - **Melhor:** pergunta de **Escolha** (lista suspensa) com os e-mails dos líderes, assim ninguém digita errado.
     Ex.: `joao.silva@empresa.com`, `maria.souza@empresa.com`.
   - Ou pergunta de **Texto**, com o subtítulo "Digite o e-mail corporativo do seu líder".
2. Confirme que em **Configurações** está marcado **"Somente pessoas da minha organização podem responder"** e **"Registrar nome"**. Assim o fluxo sabe o e-mail de quem enviou.

---

## PARTE 1 – Criar a lista "Controle de LUPs" no SharePoint

É a "planilha" onde cada LUP vira uma linha e o GA atualiza o status.

1. Abra o site do SharePoint da equipe (no Teams: canal → aba **Arquivos** → **Abrir no SharePoint**).
2. **+ Novo → Lista → Lista em branco**. Nome: **`Controle de LUPs`**.
3. A coluna **Título** já existe (use para o título da LUP). Crie as colunas abaixo em **+ Adicionar coluna**:

| Nome da coluna | Tipo |
|---|---|
| Nome | Uma linha de texto |
| Matricula | Uma linha de texto |
| Area | Uma linha de texto |
| Turno | Uma linha de texto |
| EmailLider | Uma linha de texto |
| EmailColaborador | Uma linha de texto |
| Tipo | Escolha: `Básica`, `Problema`, `Melhoria` |
| Setores | Uma linha de texto |
| Descricao | Várias linhas de texto |
| DataCriacao | Data |
| LinkAnexo | Hiperlink |
| Status | Escolha (veja abaixo) |
| ComentarioValidacao | Várias linhas de texto |
| FormalizadoPilarET | Sim/Não |
| ArquivadoListaMestre | Sim/Não |

**Opções da coluna Status:**
`Aguardando líder` · `Aprovada – liberada p/ treinamento` · `Reprovada` · `Aguardando GA encaminhar` · `Em validação dos setores` · `Aprovada – GA reformando` · `Liberada p/ treinamento`

> Crie os nomes **sem acento e sem espaço** (ex.: `Matricula`). Depois você pode trocar o nome de exibição, mas assim evita erros no fluxo.

---

## PARTE 2 – Criar o fluxo

1. Acesse **make.powerautomate.com** com seu login da empresa.
2. **+ Criar → Fluxo da nuvem automatizado**.
3. Nome: `LUP – Recebimento`.
   Gatilho: pesquise **Forms** e escolha **"Quando uma nova resposta for enviada"** → **Criar**.

### Passo 1 – Gatilho
- **ID do formulário:** selecione o formulário de LUP na lista.
  *(Se ele foi criado no Teams e não aparece, abra o formulário no navegador, copie da URL o código depois de `id=` e cole em "Inserir valor personalizado".)*

### Passo 2 – Pegar as respostas
**+ Nova etapa → Microsoft Forms → "Obter os detalhes da resposta"**
- **ID do formulário:** o mesmo formulário.
- **ID da resposta:** clique no campo e escolha, no conteúdo dinâmico, **ID da resposta**.

A partir daqui, todas as perguntas do formulário aparecem como "conteúdo dinâmico" (o ícone ⚡ ou o botão "Conteúdo dinâmico") para você clicar e usar.

### Passo 3 – Ler o anexo (a única parte "técnica")
O Forms entrega o anexo como um texto codificado. Este passo extrai o link do arquivo.

**+ Nova etapa → "Analisar JSON"** (conector *Operação de Dados*)
- **Conteúdo:** escolha a pergunta **"Anexe aqui o arquivo da sua LUP"**.
- **Esquema:** cole exatamente:

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "name": { "type": "string" },
      "link": { "type": "string" },
      "id":   { "type": "string" },
      "size": { "type": "integer" }
    }
  }
}
```

Depois: **+ Nova etapa → "Redigir"** (*Operação de Dados*). Renomeie para **`Link do anexo`** (⋯ → Renomear).
- **Entradas:** clique em **Expressão (fx)** e cole:

```
first(body('Analisar_JSON'))?['link']
```

→ **OK**.

### Passo 4 – Registrar na lista do SharePoint
**+ Nova etapa → SharePoint → "Criar item"**
- **Endereço do Site:** o site da equipe.
- **Nome da Lista:** `Controle de LUPs`.
- Preencha clicando no conteúdo dinâmico:

| Campo | O que colocar |
|---|---|
| Título | pergunta *Título da LUP* |
| Nome | pergunta *Nome completo* |
| Matricula | pergunta *Matrícula* |
| Area | pergunta *Área / Setor* |
| Turno | pergunta *Turno* |
| EmailLider | pergunta *E-mail do líder imediato* |
| EmailColaborador | **Email do respondente** |
| Tipo Value | pergunta *Tipo da LUP* |
| Setores | pergunta *Quais setores devem validar…* |
| Descricao | pergunta *Descreva…* |
| DataCriacao | pergunta *Data de criação* |
| LinkAnexo | **Saídas** da etapa *Link do anexo* |
| Status Value | deixe vazio (o passo 5 preenche) |

> **Setores** vem como `["Área","SSMSA"]`. Para gravar como `Área, SSMSA`, use a expressão (fx):
> `join(json(coalesce(<pergunta Setores>,'[]')),', ')`. Para montar, digite `join(json(coalesce(`, vá na aba **Conteúdo dinâmico**, clique na pergunta e complete com `,'[]')),', ')`.
> Se preferir, deixe sem a expressão, porque funciona igual, só fica com colchetes.

O SharePoint cria um **ID** automático (1, 2, 3…). Ele é o **número de protocolo**: `LUP-` + ID.

### Passo 5 – Avisar o colaborador que recebeu
**+ Nova etapa → Office 365 Outlook → "Enviar um email (V2)"**
- **Para:** Email do respondente
- **Assunto:** `Recebemos sua LUP – protocolo LUP-` + **ID** (do *Criar item*)
- **Corpo:**
  > Olá, *Nome*! Sua LUP "*Título*" foi recebida.
  > Protocolo: **LUP-*ID***
  > Próximo passo: LUP Básica ou de Problema → seu líder vai validar. LUP de Melhoria → o GA vai encaminhar para os setores validarem.
  > Você receberá um novo e-mail quando houver retorno.

### Passo 6 – Separar por tipo
**+ Nova etapa → "Condição"** (*Controle*)
- Esquerda: pergunta **Tipo da LUP** · **é igual a** · Direita: `Melhoria`

Isso cria dois caminhos: **Se sim** (Melhoria) e **Se não** (Básica/Problema).

---

### 🔷 Caminho "Se sim" → MELHORIA

**a) Atualizar status:** *SharePoint → "Atualizar item"*
- Site e Lista: os mesmos · **Id:** *ID* (do Criar item) · **Título:** *Título* (do Criar item)
- **Status Value:** `Aguardando GA encaminhar`

**b) Avisar o GA:** *Outlook → "Enviar um email (V2)"*
- **Para:** e-mail do GA (ou de um grupo, ex.: `ga-area@empresa.com`)
- **Assunto:** `Nova LUP de MELHORIA para encaminhar – LUP-` + ID
- **Corpo:** Nome, Área, Título, **Setores**, Descrição e o link: *Saídas* de *Link do anexo*.
  Acrescente: "Encaminhe para validação e atualize o status na lista Controle de LUPs."

*(Opcional: em vez de e-mail, "Microsoft Teams → Publicar mensagem em um chat ou canal", no canal do GA.)*

---

### 🔶 Caminho "Se não" → BÁSICA ou PROBLEMA

**a) Atualizar status:** *SharePoint → "Atualizar item"* → **Status Value:** `Aguardando líder`

**b) Pedir aprovação ao líder:** *Aprovações → "Iniciar e aguardar uma aprovação"*
- **Tipo de aprovação:** `Aprovar/Rejeitar – Primeiro a responder`
- **Título:** `Validar LUP-` + ID + ` – ` + Título
- **Atribuído a:** pergunta *E-mail do líder imediato*
- **Detalhes:**
  > Colaborador: *Nome* (*Matrícula*) – *Área*, turno *Turno*
  > Tipo: *Tipo da LUP*
  > O que ensina: *Descrição*
  > Confira se a LUP ensina um único ponto e segue o modelo padrão.
- **Link do item:** *Saídas* de *Link do anexo* · **Descrição do link:** `Abrir a LUP`

O líder recebe no **e-mail e no Teams (app Aprovações)** com os botões **Aprovar / Rejeitar** e um campo de comentário.

**c) Condição dentro do "Se não":** *Resultado* (da aprovação) **é igual a** `Approve`
> ⚠️ Escreva **`Approve`** em inglês, mesmo com o Power Automate em português.

- **Se sim (aprovou):**
  - *Atualizar item* → Status: `Aprovada – liberada p/ treinamento` · ComentarioValidacao: *Comentários* (da aprovação)
  - *Enviar um email (V2)* para *Email do respondente*: "Sua LUP-ID foi **aprovada** pelo líder e já pode ser usada para treinamento. 🎉"
- **Se não (reprovou):**
  - *Atualizar item* → Status: `Reprovada` · ComentarioValidacao: *Comentários*
  - *Enviar um email (V2)* para *Email do respondente*: "Sua LUP-ID precisa de ajustes. Comentário do líder: *Comentários*. Corrija e envie novamente pelo formulário."

---

### Passo 7 – Salvar e testar
1. **Salvar** (canto superior direito).
2. **Testar → Manualmente → Testar**.
3. Abra o formulário e envie uma LUP de teste (uma Básica e depois uma Melhoria).
4. Volte ao Power Automate: cada etapa com ✅ verde funcionou. Se alguma ficar ❌ vermelha, clique nela para ver o erro.
5. Confira a lista **Controle de LUPs**: a linha deve aparecer com o link do anexo.

---

## PARTE 3 – Como o GA usa no dia a dia

- **Lista Controle de LUPs = painel do GA.** Para mudar o status de uma Melhoria (ex.: `Em validação dos setores`), basta clicar na linha e editar.
- **Criar modos de exibição** (botão *Todos os itens → Criar novo modo de exibição*):
  - *Pendentes*: filtro Status ≠ `Liberada p/ treinamento` e ≠ `Aprovada – liberada p/ treinamento`
  - *Para formalizar no Pilar ET*: filtro `FormalizadoPilarET = Não`, agrupado por mês de criação
- **5º dia útil:** abra o modo *Para formalizar*, faça o Forms do Pilar ET, marque `FormalizadoPilarET = Sim`.
- **Após o fechamento:** arquive na Lista Mestre do GIGA e marque `ArquivadoListaMestre = Sim`.

---

## Problemas comuns

| Problema | Solução |
|---|---|
| O formulário não aparece no gatilho | Use "Inserir valor personalizado" com o ID da URL do formulário (depois de `id=`). |
| Erro em "Analisar JSON" | O anexo veio vazio. Confira se a pergunta de anexo está **obrigatória**. |
| Erro na expressão `Analisar_JSON` | Você renomeou a etapa "Analisar JSON". Use o nome novo com `_` no lugar dos espaços. |
| Aprovação não chega ao líder | O e-mail do líder está errado. Use pergunta de **Escolha** com os e-mails. |
| A condição sempre vai para "Se não" | Confira se escreveu `Approve` (em inglês) e `Melhoria` exatamente como no Forms. |
| Fluxo parou de rodar | O fluxo é ligado ao seu login. Adicione um colega como **coproprietário** (página do fluxo → *Proprietários → Editar*), para não parar se você sair. |

> **Se a segurança bloquear o Power Automate:** a parte de receber (aba Respostas + Excel + pasta de arquivos) continua funcionando só com o Forms.
