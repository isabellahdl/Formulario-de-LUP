# Formulário de LUP no Microsoft Forms (sem Google)

Tudo fica dentro do Microsoft 365 da empresa: os arquivos vão para o OneDrive/SharePoint
corporativo e só quem tem login da empresa consegue responder.

---

## 1. Criar o formulário

1. Para os arquivos irem para o **SharePoint da equipe** (e não para o OneDrive pessoal de quem criou),
   crie o formulário **a partir do Teams/SharePoint do grupo**:
   no canal do Teams → **+** (adicionar guia) → **Forms** → *Criar formulário compartilhado*.
   *(Se criar pelo forms.office.com pessoal, os anexos ficam em
   `OneDrive › Aplicativos › Microsoft Forms › <nome do formulário>` de quem criou.)*
2. **Título:** `Envio de LUP – Lição de Um Ponto`
3. **Descrição** (cole):

   > Aqui você envia a sua LUP para validação. Leva menos de 3 minutos.
   > **LUP Básica:** conhecimento fundamental de uma tarefa ou equipamento.
   > **LUP de Problema:** como identificar e resolver uma falha.
   > **LUP de Melhoria:** uma mudança que deixou o processo mais seguro, rápido ou com mais qualidade.
   > Veja abaixo o caminho que a sua LUP vai percorrer depois do envio.

4. Clique em **Inserir mídia (ícone de imagem) no cabeçalho** ou crie a primeira **Seção**
   e insira a imagem `fluxo-lup.png` (está nesta pasta).
5. Em **Estilo/Tema**, escolha um tema verde-escuro para combinar com a identidade do processo.

---

## 2. Perguntas

Use **Seções** (botão *Adicionar nova → ⋯ → Seção*) para deixar o formulário didático, uma etapa por vez.

### Seção 1 – Antes de começar
Descrição da seção:
> **Antes de enviar, confira:**
> ✓ A LUP ensina **um único ponto**
> ✓ Tem mais imagem que texto
> ✓ Está no **modelo padrão** e com título claro
> ✓ Seu nome, área e data estão no documento

Imagem da seção: `fluxo-lup.png`

| # | Pergunta | Tipo | Obrigatória |
|---|---|---|---|
| 1 | Nome completo | Texto | Sim |
| 2 | Matrícula | Texto (restrição: número) | Sim |
| 3 | Área / Setor | Escolha (Envase, Utilidades, … – liste as áreas) ou Texto | Sim |
| 4 | Turno | Escolha: A / B / C / Administrativo | Sim |
| 5 | E-mail do líder imediato | Escolha (lista com os e-mails dos líderes) – necessário para o Power Automate | Sim |

### Seção 2 – Sobre a LUP

| # | Pergunta | Tipo | Obrigatória |
|---|---|---|---|
| 6 | Título da LUP | Texto | Sim |
| 7 | Tipo da LUP | Escolha: **Básica** / **Problema** / **Melhoria** | Sim |
| 8 | Data de criação | Data | Sim |
| 9 | Equipamento / Local | Texto | Não |
| 10 | Descreva em poucas palavras o que a LUP ensina | Texto longo | Sim |

Subtítulo da pergunta 7 (aparece em letra menor):
> Básica e Problema → validada pelo **Líder**. Melhoria → o **GA** encaminha para Área, SSMSA, Qualidade e Manutenção.

### Seção 3 – Validação da Melhoria *(só aparece para Melhoria)*
Descrição:
> Sua LUP de Melhoria será encaminhada pelo GA para validação dos setores marcados abaixo.
> Depois de aprovada, o GA ajusta a versão final para a área treinar.

| # | Pergunta | Tipo | Obrigatória |
|---|---|---|---|
| 11 | Quais setores devem validar esta melhoria? | Escolha **múltipla**: Área / SSMSA / Qualidade / Manutenção | Sim |

### Seção 4 – Anexo da LUP

| # | Pergunta | Tipo | Configuração |
|---|---|---|---|
| 12 | Anexe aqui o arquivo da sua LUP | **Carregar arquivo** | Nº de arquivos: 1 (ou até 3) · Tamanho: 10 MB · Tipos: Word, Excel, PowerPoint, PDF, Imagem · Obrigatória |
| 13 | Confirmo que a LUP segue o modelo padrão e que as informações estão corretas | Escolha única: "Sim, confirmo" | Sim |

> A pergunta **Carregar arquivo** só aparece quando o formulário está configurado como
> *"Somente pessoas da minha organização podem responder"* (Configurações ⚙). Isso é bom
> para a segurança: só quem tem login da empresa envia.

### Ramificação (para a Seção 3 só aparecer em Melhoria)
*⋯ (Mais configurações) → Adicionar ramificação*, na pergunta 7:
- **Básica** → ir para **Seção 4 – Anexo**
- **Problema** → ir para **Seção 4 – Anexo**
- **Melhoria** → ir para **Seção 3 – Validação da Melhoria**

E no fim da Seção 3 → *Próxima seção* (Seção 4).

---

## 3. Configurações (⚙)

- ✅ Somente pessoas da minha organização podem responder
- ✅ Registrar nome *(preenche o e-mail de quem enviou automaticamente)*
- ✅ Uma resposta por pessoa → **desmarcar** (a pessoa pode mandar várias LUPs)
- ✅ Mostrar barra de progresso
- ✅ Mensagem de agradecimento personalizada:
  > Obrigado! Sua LUP foi recebida.
  > **Próximo passo:** LUP Básica ou de Problema → seu líder vai validar.
  > LUP de Melhoria → o GA vai encaminhar para os setores validarem.
- ✅ Receber notificação por e-mail de cada resposta *(para o dono do formulário/GA)*
- ✅ Enviar confirmação de recebimento ao respondente *(se disponível no seu tenant)*

---

## 4. Onde vocês recebem

- **Respostas:** aba *Respostas → Abrir no Excel* — uma linha por envio, com o link do anexo.
- **Arquivos:** pasta do SharePoint/OneDrive indicada no item 1.

### Opcional – Automatizar com Power Automate (passo a passo completo em `PASSO-A-PASSO-POWER-AUTOMATE.md`)
Modelo: *"Quando uma nova resposta é enviada" → "Obter detalhes da resposta"*. Depois:
1. **Adicionar item** numa Lista do SharePoint `Controle de LUPs`
   (colunas: Protocolo, Nome, Matrícula, Área, Turno, Líder, Título, Tipo, Setores, Link do arquivo,
   **Status**, Validado por, Formalizado Pilar ET, Arquivado Lista Mestre).
2. **Condição:** Tipo = Melhoria
   - Sim → e-mail/Teams para o **GA** com os setores a validar.
   - Não → e-mail/Teams para o **Líder** (ou aprovação: ação *Iniciar e aguardar uma aprovação*).
3. (Opcional) Mover/copiar o anexo para a biblioteca `LUPs/<ano-mês>` com o nome
   `<Tipo> - <Título>`.

A lista do SharePoint vira o painel do GA para acompanhar o status e, no 5º dia útil,
exportar o que vai para o Pilar ET.

---

## 5. Divulgação

- *Coletar respostas → Copiar link* ou **QR Code** (já gerado pelo próprio Forms) para imprimir
  e colar nos quadros da área.
- Fixar o formulário como guia no canal do Teams da equipe.

### Se algum operador não tiver login corporativo
O upload exige conta da empresa. Para quem não tem: o operador entrega a LUP ao líder,
que envia pelo formulário informando o nome e a matrícula do autor.
