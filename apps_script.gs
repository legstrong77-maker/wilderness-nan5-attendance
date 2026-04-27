/**
 * 荒野南五團 出席系統 — Google Apps Script 後端
 *
 * 部署步驟：
 * 1. 開啟你的 Google Sheet：
 *    https://docs.google.com/spreadsheets/d/1Tm_Nf7EdBgYQzXq_BDGteE4LqHo6Hs223zpRXvJ82V8/edit
 * 2. 上方選單 → 擴充功能 → Apps Script
 * 3. 把預設的 Code.gs 內容刪除，貼上本檔案全部內容，存檔
 * 4. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *      - 執行身分：我（你的 Google 帳號）
 *      - 誰可以存取：所有人
 *    完成後會拿到一組 https://script.google.com/macros/s/.../exec 網址
 * 5. 把那段網址貼到 index.html 的 APPS_SCRIPT_URL 設定
 *
 * 之後在網站送出「出席」會直接寫進「工作表1」對應姓名 × 月份的欄位。
 * 後台新增的活動流程會存進「活動流程」分頁（首次自動建立）。
 */

const ATT_SHEET = "工作表1";        // 你既有的出席表
const FLOW_SHEET = "活動流程";       // 自動建立的流程資料表
const MONTHS = ["7月","8月","9月","10月","11月","12月","1月","2月","3月","4月","5月","6月"];

function doGet(e){
  const action = (e && e.parameter && e.parameter.action) || "";
  if(action === "schedules"){
    return _json({ ok:true, schedules: getSchedules() });
  }
  if(action === "attendance"){
    return _json({ ok:true, attendance: getAttendanceMatrix() });
  }
  return _json({ ok:true, msg:"南五團出席系統 API 運作中", time:new Date() });
}

function doPost(e){
  try{
    const body = JSON.parse(e.postData.contents);
    if(body.type === "attendance"){
      writeAttendance(body);
      return _json({ ok:true });
    }
    if(body.type === "schedule"){
      saveSchedule(body);
      return _json({ ok:true });
    }
    if(body.type === "deleteSchedule"){
      deleteSchedule(body.month);
      return _json({ ok:true });
    }
    return _json({ ok:false, error:"unknown type" });
  }catch(err){
    return _json({ ok:false, error: String(err) });
  }
}

/* ----------- 出席 ----------- */
function writeAttendance(b){
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(ATT_SHEET);
  if(!sh) throw new Error("找不到工作表："+ATT_SHEET);
  const data = sh.getDataRange().getValues();
  // 第一列為月份標題
  const header = data[0];
  let colIdx = -1;
  for(let i=1;i<header.length;i++){
    if(String(header[i]).trim() === b.month){ colIdx = i; break; }
  }
  if(colIdx === -1) throw new Error("找不到月份欄："+b.month);

  let rowIdx = -1;
  for(let r=1;r<data.length;r++){
    if(String(data[r][0]).trim() === String(b.name).trim()){ rowIdx = r; break; }
  }
  if(rowIdx === -1){
    // 名字不在表中：附加到尾端
    rowIdx = data.length;
    sh.getRange(rowIdx+1, 1).setValue(b.name);
  }
  let val = b.status === "出席" ? "✓ 出席" : "✗ 不出席";
  if(b.note) val += "（"+b.note+"）";
  sh.getRange(rowIdx+1, colIdx+1).setValue(val);

  // 同步寫入 log 分頁
  const log = ss.getSheetByName("出席紀錄") || ss.insertSheet("出席紀錄");
  if(log.getLastRow()===0) log.appendRow(["時間","自然名","月份","狀態","備註"]);
  log.appendRow([new Date(), b.name, b.month, b.status, b.note||""]);
}

function getAttendanceMatrix(){
  const sh = SpreadsheetApp.getActive().getSheetByName(ATT_SHEET);
  return sh ? sh.getDataRange().getValues() : [];
}

/* ----------- 流程 ----------- */
function _flowSheet(){
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(FLOW_SHEET);
  if(!sh){
    sh = ss.insertSheet(FLOW_SHEET);
    sh.appendRow(["月份","主題","日期","地點","流程內容","PDF連結","更新時間"]);
  }
  return sh;
}
function saveSchedule(b){
  const sh = _flowSheet();
  const data = sh.getDataRange().getValues();
  let row = -1;
  for(let r=1;r<data.length;r++){
    if(String(data[r][0]).trim() === b.month){ row = r+1; break; }
  }
  const vals = [b.month, b.title||"", b.date||"", b.location||"", b.body||"", b.pdf||"", new Date()];
  if(row === -1) sh.appendRow(vals);
  else sh.getRange(row,1,1,vals.length).setValues([vals]);
}
function deleteSchedule(month){
  const sh = _flowSheet();
  const data = sh.getDataRange().getValues();
  for(let r=1;r<data.length;r++){
    if(String(data[r][0]).trim() === month){ sh.deleteRow(r+1); return; }
  }
}
function getSchedules(){
  const sh = _flowSheet();
  const data = sh.getDataRange().getValues();
  const out = {};
  for(let r=1;r<data.length;r++){
    const [m,title,date,location,body,pdf] = data[r];
    if(!m) continue;
    let dateStr = date;
    if(date instanceof Date){
      dateStr = Utilities.formatDate(date, Session.getScriptTimeZone()||"Asia/Taipei", "yyyy-MM-dd");
    }
    out[m] = { title, date:dateStr, location, body, pdf };
  }
  return out;
}

function _json(o){
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
