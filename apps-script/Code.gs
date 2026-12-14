/**
 * Recebedor do Formulário de LUP (Google Apps Script).
 * - Salva o anexo numa pasta do Google Drive (uma subpasta por mês).
 * - Registra uma linha na planilha "Envios".
 * - (Opcional) envia e-mail de aviso ao GA.
 *
 * Configure as 3 constantes abaixo e implante como "App da Web"
 * (Executar como: Eu · Quem pode acessar: Qualquer pessoa).
 */
const PASTA_ID = "COLE_AQUI_O_ID_DA_PASTA_DO_DRIVE";
const PLANILHA_ID = "COLE_AQUI_O_ID_DA_PLANILHA";
const EMAIL_AVISO = ""; // ex.: "ga.area@empresa.com" — deixe vazio para não enviar

const CABECALHO = [
  "Protocolo", "Recebido em", "Nome", "Matrícula", "Área", "Turno", "Líder",
  "E-mail", "Título", "Tipo", "Setores p/ validar", "Equipamento/Local",
  "Data de criação", "Descrição", "Arquivo", "Link do arquivo",
  "Status", "Validado por", "Formalizado Pilar ET", "Arquivado Lista Mestre"
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const obrig = ["nome", "matricula", "area", "titulo", "tipo", "arquivoBase64", "arquivoNome"];
    obrig.forEach(function (k) { if (!d[k]) throw new Error("Campo ausente: " + k); });

    const agora = new Date();
    const sheet = getSheet_();
    const protocolo = "LUP-" + Utilities.formatDate(agora, "America/Sao_Paulo", "yyyyMM") +
      "-" + String(sheet.getLastRow()).padStart(4, "0");

    // Pasta do mês
    const raiz = DriveApp.getFolderById(PASTA_ID);
    const nomeMes = Utilities.formatDate(agora, "America/Sao_Paulo", "yyyy-MM");
    const it = raiz.getFoldersByName(nomeMes);
    const pasta = it.hasNext() ? it.next() : raiz.createFolder(nomeMes);

    const ext = d.arquivoNome.indexOf(".") > -1 ? d.arquivoNome.split(".").pop() : "";
    const nomeArq = protocolo + " - " + limpa_(d.tipo) + " - " + limpa_(d.titulo) + (ext ? "." + ext : "");
    const blob = Utilities.newBlob(Utilities.base64Decode(d.arquivoBase64), d.arquivoTipo, nomeArq);
    const arq = pasta.createFile(blob);

    sheet.appendRow([
      protocolo, agora, d.nome, "'" + d.matricula, d.area, d.turno, d.lider,
      d.email, d.titulo, d.tipo, d.setores, d.equipamento, d.data, d.descricao,
      d.arquivoNome, arq.getUrl(),
      d.tipo === "Melhoria" ? "Aguardando GA encaminhar" : "Aguardando validação do líder",
      "", "", ""
    ]);

    if (EMAIL_AVISO) {
      MailApp.sendEmail({
        to: EMAIL_AVISO,
        subject: "Nova LUP recebida: " + protocolo + " (" + d.tipo + ")",
        htmlBody: "<p><b>" + esc_(d.titulo) + "</b></p><p>De: " + esc_(d.nome) + " – " + esc_(d.area) +
          " (turno " + esc_(d.turno) + ")<br>Líder: " + esc_(d.lider) +
          (d.setores ? "<br>Validar com: " + esc_(d.setores) : "") +
          "</p><p>" + esc_(d.descricao) + "</p><p><a href='" + arq.getUrl() + "'>Abrir arquivo</a></p>"
      });
    }
    if (d.email) {
      try {
        MailApp.sendEmail(d.email, "Recebemos sua LUP – " + protocolo,
          "Olá, " + d.nome + "!\n\nSua LUP \"" + d.titulo + "\" foi recebida.\nProtocolo: " + protocolo +
          "\n\nPróximo passo: " + (d.tipo === "Melhoria"
            ? "o GA vai encaminhar para validação (" + d.setores + ")."
            : "seu líder vai validar a LUP.") + "\n\nObrigado!");
      } catch (ignore) {}
    }

    return json_({ ok: true, protocolo: protocolo });
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, msg: "Recebedor de LUP ativo." });
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  let sh = ss.getSheetByName("Envios");
  if (!sh) sh = ss.insertSheet("Envios");
  if (sh.getLastRow() === 0) {
    sh.appendRow(CABECALHO);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CABECALHO.length).setFontWeight("bold").setBackground("#123b35").setFontColor("#ffffff");
  }
  return sh;
}

function limpa_(s) { return String(s || "").replace(/[\\/:*?"<>|]/g, "").slice(0, 80); }
function esc_(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
