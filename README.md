# Formulário de LUP

> **Sem acesso ao Google?** Use a versão Microsoft 365: [`microsoft-forms/ROTEIRO-MICROSOFT-FORMS.md`](microsoft-forms/ROTEIRO-MICROSOFT-FORMS.md) + imagem do fluxo [`microsoft-forms/fluxo-lup.png`](microsoft-forms/fluxo-lup.png).

Página didática que explica o **Processo da Ferramenta LUP** (fluxo interativo) e
recebe o **anexo da LUP** enviado pelo colaborador.

Os envios caem automaticamente em:
- **Google Drive** – o arquivo, renomeado como `LUP-AAAAMM-0001 - Tipo - Título`, numa subpasta por mês;
- **Google Planilhas** – uma linha por envio (dados do colaborador, tipo, setores, link do arquivo e colunas de status para o GA acompanhar).

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `style.css`, `app.js` | A página (fluxo + formulário) |
| `config.js` | Onde se cola a URL do recebedor |
| `apps-script/Code.gs` | Recebedor gratuito no Google Apps Script |

## Como colocar no ar (≈10 min)

1. **Drive e Planilha** – crie uma pasta no Google Drive (ex.: `LUPs Recebidas`) e uma planilha em branco.
   Copie o ID de cada uma (o trecho da URL depois de `/folders/` e de `/d/`).
2. **Apps Script** – em <https://script.google.com> → *Novo projeto*, cole o conteúdo de `apps-script/Code.gs`
   e preencha `PASTA_ID`, `PLANILHA_ID` e, se quiser aviso por e-mail, `EMAIL_AVISO`.
3. **Implantar** – *Implantar → Nova implantação → Tipo: App da Web*
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   Autorize as permissões e copie a **URL do App da Web**.
4. **Ligar a página** – cole a URL em `config.js` no campo `ENDPOINT`.
5. **Publicar a página** – no GitHub: *Settings → Pages → Branch* (a branch com estes arquivos) → *Save*.
   O link gerado é o que você divulga (dá para virar QR Code para colar na área).

> Sem a URL em `config.js` a página funciona em **modo demonstração** (mostra o protocolo, mas não envia nada) — útil para testar o visual.

## Observações
- Formatos aceitos: PDF, PowerPoint, Word, Excel, JPG/PNG, até 20 MB (ajuste em `config.js`).
- Se alterar o `Code.gs` depois, use *Gerenciar implantações → Editar → Nova versão* para manter a mesma URL.
- Se a empresa usa Microsoft 365 e o Google for bloqueado, a mesma página pode apontar para um fluxo do Power Automate (gatilho HTTP) que salva no SharePoint — basta trocar o `ENDPOINT`.
