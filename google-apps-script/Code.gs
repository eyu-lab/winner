/**
 * WINNER — รับข้อมูลฟอร์มจากเว็บไซต์ แล้วบันทึกลง Google Sheets
 *
 * วิธีติดตั้ง (ทำครั้งเดียว):
 * 1. สร้าง Google Sheet ใหม่ → เมนู Extensions → Apps Script
 * 2. ลบโค้ดเดิม แล้ววางโค้ดไฟล์นี้ทั้งหมด → Save
 * 3. Deploy → New deployment → เลือกประเภท "Web app"
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. กด Deploy → อนุญาตสิทธิ์ → คัดลอก "Web app URL"
 * 5. นำ URL ไปใส่ใน js/config.js → formEndpoint: "https://script.google.com/macros/s/....../exec"
 *
 * ข้อมูลจะแยกเป็นแท็บอัตโนมัติ: "Internship", "Manpower" และ "Employer" (คำขอจากนายจ้าง)
 * หัวคอลัมน์จะสร้างเองตามชื่อช่องในฟอร์ม (เพิ่มช่องใหม่ในฟอร์มได้เลย ไม่ต้องแก้สคริปต์)
 *
 * ไฟล์แนบ (เช่น ผลสอบภาษา) จะถูกเก็บในโฟลเดอร์ "Winner - ไฟล์แนบผู้สมัคร" ใน Google Drive
 * และในชีตจะเป็นลิงก์ไปยังไฟล์
 *
 * ⚠ เมื่อแก้โค้ดนี้แล้ว ต้อง Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy
 *   (URL เดิมยังใช้ได้) — ก่อน deploy ให้เลือกฟังก์ชัน authorizeDrive แล้วกด Run 1 ครั้งเพื่ออนุญาตสิทธิ์ Google Drive
 *
 * ใบสมัคร MANPOWER → PDF อัตโนมัติ (ตั้งค่าครั้งเดียว):
 *   1. อัปโหลดไฟล์ google-apps-script/แม่แบบใบสมัคร Manpower.docx ขึ้น Google Drive (บัญชีเดียวกับเจ้าของสคริปต์)
 *   2. เปิดไฟล์นั้น → File → Save as Google Docs → ตั้งชื่อไฟล์ใหม่ว่า "แม่แบบใบสมัคร Manpower" (ตรงกับ JOB_TEMPLATE_NAME)
 *      (แก้หน้าตาแม่แบบใน Google Docs ได้ตามสบาย แค่อย่าแก้ข้อความ {{...}})
 *   3. ใน Apps Script เลือกฟังก์ชัน authorizeDrive → Run → อนุญาตสิทธิ์ (Drive + Docs)
 *   4. Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy
 *   ทุกใบสมัครจากหน้า MANPOWER จะได้ PDF ในโฟลเดอร์ "Winner - ใบสมัคร PDF" และลิงก์ในคอลัมน์ "ใบสมัคร PDF"
 *   ใบสมัครเก่า: เลือกแถวในแท็บ Manpower → เมนู Winner → สร้าง PDF ใบสมัคร (แถวที่เลือก)
 *
 * ใบสมัคร INTERNSHIP → PDF อัตโนมัติ (ตั้งค่าแบบเดียวกัน):
 *   1. อัปโหลด google-apps-script/แม่แบบใบสมัคร Internship.docx ขึ้น Google Drive
 *   2. เปิดไฟล์ → File → Save as Google Docs → ตั้งชื่อว่า "แม่แบบใบสมัคร Internship" (ตรงกับ INTERN_TEMPLATE_NAME)
 *   3. Run authorizeDrive 1 ครั้ง → Deploy เวอร์ชันใหม่
 *   PDF จะอยู่ในโฟลเดอร์เดียวกัน ("Winner - ใบสมัคร PDF") ชื่อไฟล์ขึ้นต้นด้วย "ใบสมัครฝึกงาน_"
 *   และลิงก์อยู่ในคอลัมน์ "ใบสมัคร PDF" ของแท็บ Internship
 *
 * อีเมลยืนยันถึงผู้สมัคร: ส่งอัตโนมัติไปที่อีเมลที่ผู้สมัครกรอก (ดู sendConfirmation)
 *   หลังวางโค้ดใหม่ ให้เลือกฟังก์ชัน testConfirmation → Run (อนุญาตสิทธิ์ส่งอีเมลถ้าถูกถาม) → Deploy เวอร์ชันใหม่
 *
 * (ไม่บังคับ) ใส่อีเมลใน NOTIFY_EMAIL เพื่อรับแจ้งเตือนทุกครั้งที่มีคนสมัคร
 */
const NOTIFY_EMAIL = ""; // เช่น "winner96mp@gmail.com"

const SHEET_NAMES = { internship: "Internship", job: "Manpower", employer: "Employer", caregiver: "Caregiver" }; // Employer = คำขอจากนายจ้าง (หน้า employers.html) · Caregiver = ใบสมัครประกาศดูแลผู้สูงอายุไต้หวัน
const LEGACY_SHEET_NAMES = { job: "Job" }; // ชื่อแท็บเดิม — ถ้ายังมีอยู่จะถูกเปลี่ยนชื่อเป็นชื่อใหม่ให้อัตโนมัติ (ข้อมูลเดิมไม่หาย)

/** ▶ ฟังก์ชันแรกในไฟล์ = ตัวที่ปุ่ม Run เลือกไว้ให้ — กด Run 1 ครั้งเพื่ออนุญาตสิทธิ์ Google Drive / Docs
 *  แล้วดูผลใน Execution log ว่าพบโฟลเดอร์และแม่แบบทั้ง 2 ไฟล์หรือไม่ */
function authorizeDrive() {
  Logger.log("Upload folder: " + getUploadFolder().getUrl());
  Logger.log("PDF folder: " + getFolder(PDF_FOLDER).getUrl());
  Object.keys(TEMPLATES).forEach(function (t) {
    try { Logger.log("✔ Template " + t + ": " + DocumentApp.openById(getTemplate(t).getId()).getName()); }
    catch (err) { Logger.log("⚠ Template " + t + ": " + err); }
  });
}

/** หาประเภทฟอร์ม: จาก formType ก่อน ถ้าไม่รู้จักให้ดูจากหน้าเว็บที่ส่งมา */
function detectType(rawType, data) {
  const t = String(rawType || "").toLowerCase().trim();
  const ALIASES = { job: "job", manpower: "job", internship: "internship", employer: "employer", employers: "employer", caregiver: "caregiver" };
  if (ALIASES[t]) return ALIASES[t];
  const page = String((data || {})["หน้าเว็บ"] || "");
  if (/^employer/i.test(page)) return "employer";
  if (/^job/i.test(page)) return "job";
  if (/^internship/i.test(page)) return "internship";
  return "other";
}

/** เพิ่ม 1 แถวลงแท็บของประเภทนั้น (สร้างแท็บ/คอลัมน์ใหม่ให้อัตโนมัติ) → คืน { sheet, row, headers } */
function appendRecord(ss, type, data) {
  const name = SHEET_NAMES[type] || "Other";
  const legacy = LEGACY_SHEET_NAMES[type] && ss.getSheetByName(LEGACY_SHEET_NAMES[type]);
  if (!ss.getSheetByName(name) && legacy) legacy.setName(name);
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);

  // หัวตาราง: ใช้ของเดิม + เพิ่มคอลัมน์ใหม่ถ้ามีช่องใหม่
  const headers = sheet.getLastColumn() > 0
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].filter(String)
    : [];
  if (headers.length === 0 && data["วันที่ส่ง"]) headers.push("วันที่ส่ง");
  Object.keys(data).forEach(function (k) { if (headers.indexOf(k) === -1) headers.push(k); });
  if (TEMPLATES[type] && headers.indexOf(PDF_COLUMN) === -1) headers.push(PDF_COLUMN);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0b2f86").setFontColor("#ffffff");
  sheet.setFrozenRows(1);

  // เขียนเป็นข้อความทั้งหมด (กันเบอร์โทรเลข 0 นำหน้าหาย)
  const row = headers.map(function (h) { return data[h] !== undefined ? String(data[h]) : ""; });
  const r = sheet.getLastRow() + 1;
  sheet.getRange(r, 1, 1, row.length).setNumberFormat("@").setValues([row]);
  return { sheet: sheet, row: r, headers: headers };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = Object.assign({}, e.parameter);
    const rawType = data.formType;
    delete data.formType;
    const lang = data._lang === "en" ? "en" : "th";
    delete data._lang;
    const type = detectType(rawType, data);
    if (type === "other") data["formType (ไม่รู้จัก)"] = rawType || "(ไม่มี)"; // ไว้ตรวจสอบว่าทำไมไปลงแท็บ Other
    saveUploads(data);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const name = SHEET_NAMES[type] || "Other";
    const saved = appendRecord(ss, type, data);
    const sheet = saved.sheet, r = saved.row, headers = saved.headers;
    SpreadsheetApp.flush();
    lock.releaseLock(); // บันทึกแถวเสร็จแล้ว ปล่อยให้ใบสมัครอื่นเข้าได้ ระหว่างสร้าง PDF

    // MANPOWER / INTERNSHIP: เติมข้อมูลลงแม่แบบใบสมัคร → บันทึก PDF → ใส่ลิงก์ในคอลัมน์ "ใบสมัคร PDF"
    let pdfUrl = "";
    if (TEMPLATES[type]) {
      try {
        pdfUrl = makePdf(type, data);
      } catch (err) {
        pdfUrl = "สร้าง PDF ไม่สำเร็จ: " + err;
      }
      sheet.getRange(r, headers.indexOf(PDF_COLUMN) + 1).setValue(pdfUrl);
    }

    if (NOTIFY_EMAIL) {
      const body = headers.map(function (h) { return h + ": " + ((h === PDF_COLUMN ? pdfUrl : data[h]) || "-"); }).join("\n");
      MailApp.sendEmail(NOTIFY_EMAIL, "[Winner] ใบสมัครใหม่ — " + name, body);
    }

    // อีเมลยืนยันถึงผู้สมัคร (ส่งไม่สำเร็จก็ไม่กระทบ — ข้อมูลบันทึกแล้ว)
    try { sendConfirmation(type, data, lang); } catch (err) { Logger.log("Confirmation email failed: " + err); }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* =========================================================
   อีเมลยืนยันถึงผู้สมัคร / นายจ้าง
   - Internship, Manpower: ภาษาไทย (หรืออังกฤษ ถ้าผู้สมัครใช้เว็บเป็น EN)
   - Employer: ภาษาอังกฤษเสมอ
   ปิดได้โดยตั้ง SEND_CONFIRMATION = false
   ========================================================= */
const SEND_CONFIRMATION = true;
const REPLY_TO = "winner96mp@gmail.com";
const CONTACT_PHONES = "064-9607917 (ALINA), 064-9607827 (ALFRED)";
const SENDER_NAMES = { internship: "Winner HR International", job: "Winner 96 Management Manpower", employer: "Winner 96 Management Manpower", caregiver: "Winner 96 Management Manpower" };

function sendConfirmation(type, data, lang) {
  if (!SEND_CONFIRMATION || !SENDER_NAMES[type]) return;
  const to = String(data["อีเมล"] || data["Email"] || data["อีเมล หรือ Line ID"] || "").trim(); // Line ID (ไม่ใช่อีเมล) → ไม่ส่ง
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
  if (MailApp.getRemainingDailyQuota() < 5) return; // เก็บโควตาไว้ให้อีเมลแจ้งทีมงาน

  const g = function (k) { return String(data[k] || "").trim(); };
  const en = type === "employer" || lang === "en";
  const company = SENDER_NAMES[type];
  let subject, greet, lines;

  if (type === "employer") {
    subject = "We received your request — " + company;
    greet = "Dear " + (g("Contact Person") || "Sir/Madam") + ",";
    lines = ["Thank you for contacting " + company + ". We have received your staffing request" +
      (g("Company Name") ? " for " + g("Company Name") : "") + ".",
      "Our team will review the details and get back to you within 1–2 business days."];
  } else if (type === "internship") {
    const pos = [g("ตำแหน่งที่สนใจ (อันดับ 1)"), g("ตำแหน่งที่สนใจ (อันดับ 2)")].filter(String).join(", ");
    const who = en ? (g("ชื่อ-นามสกุล (อังกฤษ)") || g("ชื่อ-นามสกุล (ไทย)")) : (g("ชื่อ-นามสกุล (ไทย)") || g("ชื่อ-นามสกุล (อังกฤษ)"));
    subject = en ? "We received your application — " + company : "ได้รับใบสมัครของคุณแล้ว — " + company;
    greet = en ? "Dear " + who + "," : "สวัสดีคุณ " + who + ",";
    lines = en
      ? ["Thank you for applying to the Taiwan Hotel Internship Program." + (pos ? " Position: " + pos + "." : ""),
         "Our team will contact you within 1–2 business days."]
      : ["ขอบคุณที่สมัครโครงการฝึกงานโรงแรมไต้หวัน เราได้รับใบสมัครของคุณเรียบร้อยแล้ว" + (pos ? " (ตำแหน่ง: " + pos + ")" : ""),
         "ทีมงานจะติดต่อกลับภายใน 1–2 วันทำการ"];
  } else { // job
    const who = en ? (g("ชื่อ-นามสกุล (อังกฤษ)") || g("ชื่อ-นามสกุล")) : (g("ชื่อ-นามสกุล") || g("ชื่อ-นามสกุล (อังกฤษ)"));
    const country = en ? ((g("ประเทศ").match(/\(([^)]+)\)\s*$/) || [])[1] || g("ประเทศ")) : g("ประเทศ"); // "ไต้หวัน (Taiwan)" → "Taiwan"
    const detail = [country, g("ตำแหน่ง")].filter(String).join(" · ");
    subject = en ? "We received your application — " + company : "ได้รับใบสมัครของคุณแล้ว — " + company;
    greet = en ? "Dear " + who + "," : "สวัสดีคุณ " + who + ",";
    lines = en
      ? ["Thank you for applying for an overseas job with us." + (detail ? " (" + detail + ")" : ""),
         "Our team will contact you within 1–2 business days."]
      : ["ขอบคุณที่สมัครงานต่างประเทศกับเรา เราได้รับใบสมัครของคุณเรียบร้อยแล้ว" + (detail ? " (" + detail + ")" : ""),
         "ทีมงานจะติดต่อกลับภายใน 1–2 วันทำการ"];
  }

  const contact = en ? "Questions? Call " + CONTACT_PHONES + " or reply to this email."
                     : "สอบถามเพิ่มเติม โทร " + CONTACT_PHONES + " หรือตอบกลับอีเมลนี้";
  const note = en ? "This is an automatic confirmation. Please do not submit the form again."
                  : "อีเมลนี้ส่งอัตโนมัติเพื่อยืนยันการสมัคร ไม่ต้องส่งใบสมัครซ้ำ";
  const sign = en ? "Best regards,\n" + company : "ขอแสดงความนับถือ\n" + company;
  const esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };

  const text = [greet, ""].concat(lines, ["", contact, "", sign, "", note]).join("\n");
  const html =
    '<div style="font-family:Arial,Tahoma,sans-serif;font-size:15px;color:#1f2937;line-height:1.6;max-width:560px">' +
    '<div style="background:#0b2f86;color:#fff;padding:14px 20px;border-radius:8px 8px 0 0;font-weight:bold">' + esc(company) + '</div>' +
    '<div style="border:1px solid #e5e7eb;border-top:0;padding:20px;border-radius:0 0 8px 8px">' +
    '<p>' + esc(greet) + '</p>' + lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join("") +
    '<p>' + esc(contact) + '</p><p>' + esc(sign).replace(/\n/g, "<br>") + '</p>' +
    '<p style="color:#6b7280;font-size:12px;margin-top:20px">' + esc(note) + '</p></div></div>';

  MailApp.sendEmail({ to: to, subject: subject, body: text, htmlBody: html, name: company, replyTo: REPLY_TO });
}

/* =========================================================
   ใบสมัคร MANPOWER → PDF (เติมข้อมูลลงแม่แบบ Google Docs อัตโนมัติ)
   แม่แบบมีช่อง {{...}} ตามรายการใน jobFillValues() ด้านล่าง
   ช่องที่ไม่มีในเว็บ (เลขบัตร, ชื่อเล่น, สุขภาพ ฯลฯ) จะเว้นว่างไว้ให้เขียนด้วยมือ
   ========================================================= */
const JOB_TEMPLATE_ID = "";                          // ID ของ Google Docs แม่แบบ (ถ้าว่าง จะค้นหาจากชื่อด้านล่าง)
const JOB_TEMPLATE_NAME = "แม่แบบใบสมัคร Manpower";  // ชื่อไฟล์แม่แบบใน Google Drive
const PDF_FOLDER = "Winner - ใบสมัคร PDF";
const PDF_COLUMN = "ใบสมัคร PDF";
const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

/** แปลงข้อมูลจากฟอร์ม → ค่าที่จะเติมแทน {{key}} ในแม่แบบ */
function jobFillValues(data) {
  const g = function (k) { return data[k] === undefined || data[k] === null ? "" : String(data[k]).trim(); };

  // วันเกิดจากเว็บมาเป็น "25 ธันวาคม 2543" (พ.ศ.)
  const dob = g("วันเกิด").split(/\s+/);
  const mi = THAI_MONTHS.indexOf(dob[1] || "");
  // วันที่ส่ง: "11/11/2569 13:48:55" → "11/11/2569"
  const sent = g("วันที่ส่ง").split(/\s+/)[0] ||
    Utilities.formatDate(new Date(), "Asia/Bangkok", "d/M/") + (Number(Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy")) + 543);
  const addr = g("ที่อยู่ที่ติดต่อได้");
  const zip = (addr.match(/\d{5}(?!.*\d{5})/) || [""])[0];
  const abroad = g("ประสบการณ์ต่างประเทศ") === "มี";
  const ex = function (kind, n, f) { return g("ประสบการณ์" + kind + " " + n + " - " + f); };

  return {
    date: sent,
    country: g("ประเทศ"),
    position: g("ตำแหน่ง"),
    name_th: g("ชื่อ-นามสกุล"),
    name_en: g("ชื่อ-นามสกุล (อังกฤษ)"),
    d: dob[0] || "",
    m: mi >= 0 ? String(mi + 1) : "",
    month: mi >= 0 ? THAI_MONTHS[mi] : "",
    y: dob[2] || "",
    age: g("อายุ"),
    cm: g("ส่วนสูง (ซม.)"),
    addr_id: g("ที่อยู่ตามบัตรประชาชน"),
    addr: addr,
    postcode: zip,
    tel: g("เบอร์โทร"),
    edu: g("ระดับการศึกษาสูงสุด"),
    school: g("สถานศึกษา"),
    l1_co: ex("ในประเทศ", 1, "บริษัท"), l1_pos: ex("ในประเทศ", 1, "ตำแหน่ง"), l1_dur: ex("ในประเทศ", 1, "ระยะเวลา"),
    l2_co: ex("ในประเทศ", 2, "บริษัท"), l2_pos: ex("ในประเทศ", 2, "ตำแหน่ง"), l2_dur: ex("ในประเทศ", 2, "ระยะเวลา"),
    a1_country: ex("ต่างประเทศ", 1, "ประเทศ"), a1_co: ex("ต่างประเทศ", 1, "บริษัท"), a1_pos: ex("ต่างประเทศ", 1, "ตำแหน่ง"), a1_dur: ex("ต่างประเทศ", 1, "ระยะเวลา"),
    a2_country: ex("ต่างประเทศ", 2, "ประเทศ"), a2_co: ex("ต่างประเทศ", 2, "บริษัท"), a2_pos: ex("ต่างประเทศ", 2, "ตำแหน่ง"), a2_dur: ex("ต่างประเทศ", 2, "ระยะเวลา"),
    abroad_yes: abroad ? "☑" : "☐",
    abroad_no: g("ประสบการณ์ต่างประเทศ") === "ไม่มี" ? "☑" : "☐"
  };
}

/* =========================================================
   ใบสมัคร INTERNSHIP → PDF (แม่แบบ "แม่แบบใบสมัคร Internship")
   ช่องที่เว็บไม่มี (เลขบัตร, ครอบครัว, ผู้ติดต่อฉุกเฉิน ฯลฯ) เว้นเส้นไว้ให้เขียนด้วยมือ
   ========================================================= */
const INTERN_TEMPLATE_ID = "";
const INTERN_TEMPLATE_NAME = "แม่แบบใบสมัคร Internship";

/** แปลงข้อมูลจากฟอร์มฝึกงาน → ค่าที่จะเติมแทน {{key}} ในแม่แบบ */
function internFillValues(data) {
  const g = function (k) { return data[k] === undefined || data[k] === null ? "" : String(data[k]).trim(); };
  const box = function (on) { return on ? "☑" : "☐"; };

  // วันเกิด "25 ธันวาคม 2546" (พ.ศ.) → อายุ ณ วันนี้
  const dob = g("วันเกิด").split(/\s+/);
  const mi = THAI_MONTHS.indexOf(dob[1] || "");
  let age = "";
  if (mi >= 0 && Number(dob[0]) && Number(dob[2])) {
    const now = new Date(), y = Number(dob[2]) - 543;
    age = now.getFullYear() - y - ((now.getMonth() < mi || (now.getMonth() === mi && now.getDate() < Number(dob[0]))) ? 1 : 0);
    age = String(age);
  }

  // ช่วงเวลาฝึกงาน: "มิถุนายน 2570 ⚠ ..." + ระยะเวลา "12 เดือน" → "มิถุนายน 2570 – พฤษภาคม 2571"
  const start = g("ช่วงเวลาฝึกงาน").split("⚠")[0].trim();
  const months = parseInt(g("ระยะเวลา"), 10);
  let period = start;
  const sp = start.split(/\s+/), smi = THAI_MONTHS.indexOf(sp[0] || "");
  if (smi >= 0 && Number(sp[1]) && months) {
    const end = Number(sp[1]) * 12 + smi + months - 1;
    period = start + " – " + THAI_MONTHS[end % 12] + " " + Math.floor(end / 12);
  }

  // ตำแหน่ง: อันดับ 1 / อันดับ 2 (แบบเก่า: ช่องเดียวคั่นด้วย ", ") → ช่อง 1) และ 2)
  const pos = (g("ตำแหน่งที่สนใจ (อันดับ 1)") || g("ตำแหน่งที่สนใจ (อันดับ 2)"))
    ? [g("ตำแหน่งที่สนใจ (อันดับ 1)"), g("ตำแหน่งที่สนใจ (อันดับ 2)")]
    : g("ตำแหน่งที่สนใจ").split(/,\s*/).filter(String);
  if (g("อายุ")) age = g("อายุ");

  // ผลสอบภาษา → ช่อง Certificate ในตารางภาษา
  const tests = Object.keys(data).filter(function (k) { return /^ผลสอบภาษา \d+ - ประเภท$/.test(k); })
    .map(function (k) { return g(k); }).filter(String);
  const cn = tests.filter(function (t) { return /TOCFL/i.test(t); });
  const en = tests.filter(function (t) { return /TOEIC|TOEFL|IELTS|CEFR/i.test(t); });
  const ot = tests.filter(function (t) { return cn.indexOf(t) < 0 && en.indexOf(t) < 0; });
  const cert = function (list) { return list.length ? "☑ " + list.join(", ").replace(/\s*\(.*?\)/g, "") : "☐"; };

  const sent = g("วันที่ส่ง").split(/\s+/)[0] ||
    Utilities.formatDate(new Date(), "Asia/Bangkok", "d/M/") + (Number(Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy")) + 543);
  const status = g("สถานะการศึกษา");
  const sex = g("เพศ");

  return {
    date: sent,
    uni: g("สถาบันการศึกษา"),
    faculty: g("คณะ"),
    major: g("สาขาวิชา") || g("คณะ/สาขา"),
    pos1: pos[0] || "",
    pos2: pos.slice(1).join(", "),
    duration: g("ระยะเวลา"),
    period: period,
    name_th: g("ชื่อ-นามสกุล (ไทย)"),
    name_en: g("ชื่อ-นามสกุล (อังกฤษ)"),
    nick: g("ชื่อเล่น"),
    dob: g("วันเกิด"),
    age: age,
    g_m: box(sex === "ชาย"), g_f: box(sex === "หญิง"), g_l: box(sex === "LGBTQ+"),
    year: (status.match(/ปี\s*(\d)/) || [])[1] || status,
    gpa: g("GPA"),
    gpax: g("GPAX"),
    gpax_or_gpa: g("GPAX") || g("GPA"),
    religion: g("ศาสนา") === "อื่นๆ" ? (g("ศาสนาอื่นๆ (ระบุ)") || "อื่นๆ") : g("ศาสนา"),
    tel: g("เบอร์โทร"),
    email: g("อีเมล"),
    cert_en: cert(en), cert_cn: cert(cn), cert_ot: cert(ot)
  };
}

/* แม่แบบของแต่ละประเภทฟอร์ม */
const TEMPLATES = {
  job: { id: JOB_TEMPLATE_ID, name: JOB_TEMPLATE_NAME, fill: jobFillValues, prefix: "ใบสมัคร_",
    nameKeys: ["ชื่อ-นามสกุล (อังกฤษ)", "ชื่อ-นามสกุล"] },
  internship: { id: INTERN_TEMPLATE_ID, name: INTERN_TEMPLATE_NAME, fill: internFillValues, prefix: "ใบสมัครฝึกงาน_",
    nameKeys: ["ชื่อ-นามสกุล (อังกฤษ)", "ชื่อ-นามสกุล (ไทย)"] }
};

/** เดิม: ใช้กับ Manpower (คงไว้ให้โค้ด/ทริกเกอร์เก่าเรียกได้) */
function makeJobPdf(data) { return makePdf("job", data); }

/** สร้าง PDF ใบสมัครจากข้อมูล 1 คน แล้วคืนลิงก์ไฟล์ PDF */
function makePdf(type, data) {
  const t = TEMPLATES[type];
  const template = getTemplate(type);
  const folder = getFolder(PDF_FOLDER);
  const whoKey = t.nameKeys.filter(function (k) { return data[k]; })[0];
  const who = (whoKey ? data[whoKey] : "applicant").toString().trim();
  const stamp = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyyMMdd-HHmmss");
  const fileName = t.prefix + who + "_" + stamp;

  const copy = template.makeCopy(fileName, folder);
  try {
    const doc = DocumentApp.openById(copy.getId());
    const body = doc.getBody();
    const values = t.fill(data);
    Object.keys(values).forEach(function (k) {
      body.replaceText("\\{\\{" + k + "\\}\\}", values[k].replace(/\$/g, "＄"));
    });
    body.replaceText("\\{\\{[A-Za-z0-9_]+\\}\\}", ""); // ช่องที่ไม่มีข้อมูล → เว้นว่าง
    doc.saveAndClose();
    const pdf = folder.createFile(copy.getAs(MimeType.PDF)).setName(fileName + ".pdf");
    return pdf.getUrl();
  } finally {
    copy.setTrashed(true); // ลบสำเนา Google Docs ชั่วคราว เก็บไว้แค่ PDF
  }
}

function getTemplate(type) {
  const t = TEMPLATES[type];
  if (t.id) return DriveApp.getFileById(t.id);
  const it = DriveApp.getFilesByName(t.name);
  while (it.hasNext()) {
    const f = it.next();
    if (f.getMimeType() === MimeType.GOOGLE_DOCS && !f.isTrashed()) return f;
  }
  throw new Error('ไม่พบแม่แบบ Google Docs ชื่อ "' + t.name + '" (ถ้าอัปโหลดเป็น .docx ต้องเปิดแล้วเลือก File → Save as Google Docs)');
}
function getJobTemplate() { return getTemplate("job"); }

function getFolder(name) {
  const it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}

/** เมนู "Winner" ใน Google Sheet: สร้าง PDF ใหม่ให้แถวที่เลือก (ใช้กับใบสมัครเก่า หรือเมื่อแก้แม่แบบ) */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Winner")
    .addItem("สร้าง PDF ใบสมัคร (แถวที่เลือก)", "makePdfForSelectedRows")
    .addItem("ย้ายใบสมัครจากแท็บ Other ไปแท็บที่ถูกต้อง", "moveOtherRows")
    .addItem("อัปเดตสถิติผู้เข้าชม (แท็บ Stats)", "writeStatsSheet")
    .addItem("รีเซ็ตสถิติผู้เข้าชม (เริ่มนับจาก 0)", "resetStats")
    .addToUi();
}

/** ย้ายแถวในแท็บ "Other" ไป Manpower / Internship ตามหน้าเว็บที่ส่งมา (ใบ Manpower จะสร้าง PDF ให้ด้วย) */
function moveOtherRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const other = ss.getSheetByName("Other");
  if (!other || other.getLastRow() < 2) { ss.toast("ไม่มีแถวในแท็บ Other", "Winner"); return; }
  const values = other.getDataRange().getDisplayValues();
  const headers = values[0];
  const moved = [];
  for (let i = 1; i < values.length; i++) {
    const data = {};
    headers.forEach(function (h, c) { if (h && h !== "formType (ไม่รู้จัก)" && h !== PDF_COLUMN && values[i][c] !== "") data[h] = values[i][c]; });
    const type = detectType("", data);
    if (type === "other") continue;
    const saved = appendRecord(ss, type, data);
    if (TEMPLATES[type]) {
      let url;
      try { url = makePdf(type, data); } catch (err) { url = "สร้าง PDF ไม่สำเร็จ: " + err; }
      saved.sheet.getRange(saved.row, saved.headers.indexOf(PDF_COLUMN) + 1).setValue(url);
    }
    moved.push(i + 1);
  }
  for (let k = moved.length - 1; k >= 0; k--) other.deleteRow(moved[k]); // ลบจากล่างขึ้นบน
  ss.toast("ย้ายแล้ว " + moved.length + " แถว" + (other.getLastRow() < 2 ? " (แท็บ Other ว่างแล้ว ลบทิ้งได้)" : ""), "Winner");
}

function makePdfForSelectedRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const ui = SpreadsheetApp.getUi();
  const type = Object.keys(SHEET_NAMES).filter(function (k) { return SHEET_NAMES[k] === sheet.getName(); })[0];
  if (!type || !TEMPLATES[type]) { ui.alert('กรุณาเลือกแถวในแท็บ "' + SHEET_NAMES.job + '" หรือ "' + SHEET_NAMES.internship + '"'); return; }

  let headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  let col = headers.indexOf(PDF_COLUMN) + 1;
  if (!col) { col = headers.length + 1; sheet.getRange(1, col).setValue(PDF_COLUMN).setFontWeight("bold").setBackground("#0b2f86").setFontColor("#ffffff"); }

  const range = sheet.getActiveRange();
  let done = 0;
  for (let r = Math.max(2, range.getRow()); r <= range.getLastRow(); r++) {
    const vals = sheet.getRange(r, 1, 1, headers.length).getDisplayValues()[0];
    const data = {};
    headers.forEach(function (h, i) { if (h) data[h] = vals[i]; });
    if (!TEMPLATES[type].nameKeys.some(function (k) { return data[k]; })) continue;
    try { sheet.getRange(r, col).setValue(makePdf(type, data)); done++; }
    catch (err) { sheet.getRange(r, col).setValue("สร้าง PDF ไม่สำเร็จ: " + err); }
  }
  ss.toast("สร้าง PDF แล้ว " + done + " ใบ", "Winner");
}

/**
 * ไฟล์แนบจากเว็บ (เช่น ไฟล์ผลสอบภาษา) มาในช่อง "_file:<ชื่อช่อง>" เป็น JSON {name, type, data(base64)}
 * บันทึกลงโฟลเดอร์ UPLOAD_FOLDER ใน Google Drive ของเจ้าของสคริปต์ แล้วแทนค่าช่องนั้นด้วยลิงก์ไฟล์
 * ไฟล์เป็นแบบส่วนตัว (เปิดได้เฉพาะเจ้าของ Drive / คนที่แชร์โฟลเดอร์ให้)
 */
const UPLOAD_FOLDER = "Winner - ไฟล์แนบผู้สมัคร";
const MAX_UPLOAD_MB = 5;

function saveUploads(data) {
  Object.keys(data).forEach(function (key) {
    if (key.indexOf("_file:") !== 0) return;
    const field = key.slice(6);
    try {
      const f = JSON.parse(data[key]);
      const bytes = Utilities.base64Decode(f.data);
      if (bytes.length > MAX_UPLOAD_MB * 1024 * 1024) throw new Error("ไฟล์ใหญ่เกิน " + MAX_UPLOAD_MB + " MB");
      const who = data["ชื่อ-นามสกุล (อังกฤษ)"] || data["ชื่อ-นามสกุล (ไทย)"] || data["ชื่อ-นามสกุล"] || "applicant";
      const stamp = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyyMMdd-HHmmss");
      const blob = Utilities.newBlob(bytes, f.type, stamp + "_" + who + "_" + f.name);
      data[field] = getUploadFolder().createFile(blob).getUrl();
    } catch (err) {
      data[field] = "อัปโหลดไม่สำเร็จ: " + err;
    }
    delete data[key];
  });
}

function getUploadFolder() {
  const it = DriveApp.getFoldersByName(UPLOAD_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(UPLOAD_FOLDER);
}

/** เปิด URL /exec ในเบราว์เซอร์เพื่อตรวจว่าโค้ดเวอร์ชันไหน deploy อยู่ (ไม่บันทึกอะไรลงชีต)
 *  เติม ?formType=job ท้าย URL เพื่อดูว่าใบสมัครประเภทนั้นจะไปลงแท็บไหน */
const CODE_VERSION = "2026-12-01 caregiver-v1";

/** ▶ ทดสอบอีเมลยืนยัน: เลือกฟังก์ชันนี้ → Run → จะส่งตัวอย่าง 3 แบบไปที่อีเมลของเจ้าของสคริปต์ */
function testConfirmation() {
  const me = Session.getEffectiveUser().getEmail();
  sendConfirmation("internship", { "อีเมล": me, "ชื่อ-นามสกุล (ไทย)": "ทดสอบ ระบบ", "ตำแหน่งที่สนใจ (อันดับ 1)": "Front Office" }, "th");
  sendConfirmation("job", { "อีเมล": me, "ชื่อ-นามสกุล": "ทดสอบ ระบบ", "ประเทศ": "ไต้หวัน (Taiwan)", "ตำแหน่ง": "พนักงานโรงงาน" }, "th");
  sendConfirmation("employer", { "Email": me, "Contact Person": "Test User", "Company Name": "Test Co." }, "en");
  Logger.log("Sent 3 test emails to " + me + " · remaining quota today: " + MailApp.getRemainingDailyQuota());
}

/* =========================================================
   สถิติผู้เข้าชม: เว็บเรียก /exec?hit=<หน้า> (นับ 1 ครั้งต่อการเปิดเว็บ 1 รอบ)
   หรือ ?hit=<หน้า>&count=0 (อ่านอย่างเดียว) → { views, total }
   เก็บใน Script Properties · ดูทุกหน้า: เมนู Winner → อัปเดตสถิติผู้เข้าชม (แท็บ "Stats")
   ========================================================= */
const STATS_PAGE_RE = /^(index|internship|job|job-country|employers|about)\.html(\?c=[a-z0-9-]{1,30})?$/;
const STATS_TOTAL = "views:__total";

function hitCounter(p) {
  const page = String(p.hit || "").toLowerCase().trim();
  if (!STATS_PAGE_RE.test(page)) return { ok: false, error: "unknown page" };
  const props = PropertiesService.getScriptProperties();
  const key = "views:" + page;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let views = Number(props.getProperty(key) || 0), total = Number(props.getProperty(STATS_TOTAL) || 0);
    if (p.count !== "0") {
      views++; total++;
      const upd = {}; upd[key] = String(views); upd[STATS_TOTAL] = String(total);
      props.setProperties(upd);
    }
    return { ok: true, page: page, views: views, total: total };
  } finally { lock.releaseLock(); }
}

/** เมนู Winner → อัปเดตสถิติผู้เข้าชม: เขียนยอดทุกหน้าลงแท็บ "Stats" */
function writeStatsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const all = PropertiesService.getScriptProperties().getProperties();
  const rows = Object.keys(all).filter(function (k) { return k.indexOf("views:") === 0 && k !== STATS_TOTAL; })
    .map(function (k) { return [k.slice(6), Number(all[k])]; })
    .sort(function (a, b) { return b[1] - a[1]; });
  rows.push(["รวมทั้งเว็บไซต์", Number(all[STATS_TOTAL] || 0)]);
  const sh = ss.getSheetByName("Stats") || ss.insertSheet("Stats");
  sh.clear();
  sh.getRange(1, 1, 1, 3).setValues([["หน้าเว็บ", "จำนวนผู้เข้าชม", "อัปเดตเมื่อ " + Utilities.formatDate(new Date(), "Asia/Bangkok", "d/M/yyyy HH:mm")]])
    .setFontWeight("bold").setBackground("#0b2f86").setFontColor("#ffffff");
  sh.getRange(2, 1, rows.length, 2).setValues(rows);
  sh.getRange(rows.length + 1, 1, 1, 2).setFontWeight("bold");
  sh.setFrozenRows(1);
  ss.toast("อัปเดตสถิติแล้ว", "Winner");
}

/** เมนู Winner → รีเซ็ตสถิติผู้เข้าชม: ถามยืนยันก่อน แล้วล้างยอดทุกหน้าเป็น 0 */
function resetStats() {
  const ui = SpreadsheetApp.getUi();
  const ok = ui.alert("รีเซ็ตสถิติผู้เข้าชม", "ล้างยอดผู้เข้าชมทุกหน้าให้เริ่มนับจาก 0 ใช่ไหม?\n(ย้อนกลับไม่ได้)", ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let n = 0;
  try {
    Object.keys(props.getProperties()).forEach(function (k) {
      if (k.indexOf("views:") === 0) { props.deleteProperty(k); n++; }
    });
  } finally { lock.releaseLock(); }
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Stats");
  if (sh) writeStatsSheet();
  SpreadsheetApp.getActiveSpreadsheet().toast("รีเซ็ตแล้ว (" + n + " รายการ) เริ่มนับใหม่จาก 0", "Winner");
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.hit !== undefined) return ContentService.createTextOutput(JSON.stringify(hitCounter(p))).setMimeType(ContentService.MimeType.JSON);
  const out = { ok: true, message: "Winner form endpoint is running.", version: CODE_VERSION, sheets: SHEET_NAMES };
  if (p.formType !== undefined || p["หน้าเว็บ"] !== undefined) {
    const type = detectType(p.formType, p);
    out.test = { formType: p.formType, type: type, sheet: SHEET_NAMES[type] || "Other" };
  }
  out.templates = {};
  Object.keys(TEMPLATES).forEach(function (t) {
    try { out.templates[t] = getTemplate(t).getName(); } catch (err) { out.templates[t] = "⚠ " + err.message; }
  });
  return ContentService.createTextOutput(JSON.stringify(out, null, 2)).setMimeType(ContentService.MimeType.JSON);
}
