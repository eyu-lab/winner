/* =========================================================
   WINNER — application forms
   <form data-form="internship|job|employer" [data-lang="en"]> ... </form>
   ส่งข้อมูลไปที่ WINNER_CONFIG.formEndpoint (Google Apps Script)
   ========================================================= */
(function () {
  "use strict";
  const CFG = window.WINNER_CONFIG || {};

  /* ข้อความแจ้งเตือน: ไทย (ค่าเริ่มต้น) / อังกฤษ (<form data-lang="en">) */
  const MSG = {
    th: { required: "กรุณากรอกข้อมูลช่องนี้", choose: "กรุณาเลือกอย่างน้อย 1 ตัวเลือก", consent: "กรุณายอมรับเงื่อนไขการเก็บข้อมูลส่วนบุคคล", file: "กรุณาแนบไฟล์", fileType: "รองรับเฉพาะไฟล์ ", fileSize: (m) => `ไฟล์ใหญ่เกิน ${m} MB กรุณาลดขนาดไฟล์`, email: "รูปแบบอีเมลไม่ถูกต้อง", tel: "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลัก เช่น 0812345678", pattern: "รูปแบบข้อมูลไม่ถูกต้อง", enOnly: "กรุณากรอกเป็นภาษาอังกฤษเท่านั้น (A–Z)", sending: "กำลังส่งข้อมูล...", overlay: "กำลังส่งใบสมัคร...", wait: "กรุณารอสักครู่ และอย่าปิดหน้านี้", fail: "ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่ หรือโทรติดต่อเรา" },
    en: { required: "Please fill in this field", choose: "Please choose at least one option", consent: "Please accept the data consent to continue", file: "Please attach a file", fileType: "Accepted file types: ", fileSize: (m) => `File is larger than ${m} MB`, email: "Please enter a valid email address", tel: "Please enter a valid phone number, e.g. +886 912 345 678", pattern: "Invalid format", enOnly: "English letters only (A–Z)", sending: "Sending...", overlay: "Sending your request...", wait: "Please wait and keep this page open", fail: "Could not send. Please try again or email us." }
  };
  const msgs = (form) => MSG[form.dataset.lang === "en" ? "en" : "th"];

  function setInvalid(field, msg) {
    const wrap = field.closest(".field");
    if (!wrap) return;
    wrap.classList.add("invalid");
    let err = wrap.querySelector(".err");
    if (!err) {
      err = document.createElement("span");
      err.className = "err";
      wrap.appendChild(err);
    }
    err.textContent = msg;
  }

  function clearInvalid(field) {
    const wrap = field.closest(".field");
    if (wrap) wrap.classList.remove("invalid");
  }

  function validate(form) {
    let firstBad = null;
    const M = msgs(form);
    const en = form.dataset.lang === "en";
    form.querySelectorAll(".field.invalid").forEach((f) => f.classList.remove("invalid"));
    const checkedGroups = new Set();

    form.querySelectorAll("input, select, textarea").forEach((el) => {
      if (el.type === "hidden" || el.disabled) return;
      if ((el.type === "radio" || el.type === "checkbox") && el.required) {
        if (checkedGroups.has(el.name)) return;
        checkedGroups.add(el.name);
        if (!form.querySelector(`[name="${CSS.escape(el.name)}"]:checked`)) {
          if (el.type === "checkbox" && el.closest(".consent")) {
            showToast(M.consent);
          } else setInvalid(el, M.choose);
          firstBad = firstBad || el;
        }
        return;
      }
      if (el.type === "file") {
        const file = el.files[0];
        if (el.required && !file) {
          setInvalid(el, M.file);
          firstBad = firstBad || el;
        } else if (file) {
          const max = parseFloat(el.dataset.maxMb || "5");
          // นามสกุลที่รับได้: data-ext="pdf,doc,docx" (ค่าเริ่มต้น PDF/JPG/PNG)
          const exts = (el.dataset.ext || "pdf,jpg,jpeg,png").split(",").map((s) => s.trim().toLowerCase());
          const okType = exts.includes((file.name.split(".").pop() || "").toLowerCase());
          if (!okType) { setInvalid(el, M.fileType + [...new Set(exts.map((s) => s === "jpeg" ? "jpg" : s))].join(", ").toUpperCase()); firstBad = firstBad || el; }
          else if (file.size > max * 1024 * 1024) { setInvalid(el, M.fileSize(max)); firstBad = firstBad || el; }
        }
        return;
      }
      const v = (el.value || "").trim();
      if (el.required && !v) {
        setInvalid(el, el.dataset.msg || M.required);
        firstBad = firstBad || el;
        return;
      }
      if (!v) return;
      if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        setInvalid(el, M.email);
        firstBad = firstBad || el;
      }
      // เบอร์ไทย 0xxxxxxxxx · ฟอร์มภาษาอังกฤษรับเบอร์ต่างประเทศ (+ รหัสประเทศ)
      const telOk = en ? /^\+?\d{7,15}$/.test(v.replace(/[\s().-]/g, "")) : /^0\d{8,9}$/.test(v.replace(/[\s-]/g, ""));
      if (el.type === "tel" && !telOk) {
        setInvalid(el, M.tel);
        firstBad = firstBad || el;
      }
      // ช่องภาษาอังกฤษล้วน (data-en-only): ตัวอักษร A–Z, ช่องว่าง, จุด, ขีด, '
      if ("enOnly" in el.dataset && !/^[A-Za-z][A-Za-z .'-]*$/.test(v)) {
        setInvalid(el, M.enOnly);
        firstBad = firstBad || el;
        return;
      }
      if (el.pattern && !new RegExp(el.pattern).test(v)) {
        setInvalid(el, el.title || M.pattern);
        firstBad = firstBad || el;
      }
    });

    if (firstBad) {
      const target = firstBad.closest(".field") || firstBad;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => firstBad.focus({ preventScroll: true }), 350);
      return false;
    }
    return true;
  }

  const readBase64 = (file) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

  /* ไฟล์แนบ: ส่งเป็น base64 ในช่อง "_file:<ชื่อช่อง>" → Apps Script บันทึกลง Google Drive แล้วใส่ลิงก์ในชีต */
  async function collect(form) {
    const data = {};
    for (const el of form.querySelectorAll('input[type="file"]')) {
      const file = !el.disabled && el.files[0];
      if (!file) continue;
      data[el.name] = file.name;
      data["_file:" + el.name] = JSON.stringify({ name: file.name, type: file.type || "application/octet-stream", data: await readBase64(file) });
    }
    new FormData(form).forEach((value, key) => {
      if (typeof value !== "string") return; // ไฟล์จัดการด้านบนแล้ว
      value = value.trim();
      data[key] = data[key] ? `${data[key]}, ${value}` : value;
    });
    data["วันที่ส่ง"] = new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });
    data["formType"] = form.dataset.form;
    data["หน้าเว็บ"] = location.pathname.split("/").pop() + location.search;
    data["_lang"] = window.WINNER_I18N?.isEn?.() ? "en" : "th"; // ภาษาของอีเมลยืนยัน (ไม่บันทึกลงชีต)
    return data;
  }

  async function send(data) {
    if (!CFG.formEndpoint) {
      // Demo mode — เก็บไว้ใน browser เพื่อทดสอบเท่านั้น
      try {
        const key = "winner_submissions";
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        const slim = {};
        Object.keys(data).forEach((k) => { if (!k.startsWith("_file:")) slim[k] = data[k]; }); // ไม่เก็บไฟล์ใน browser
        list.push(slim);
        localStorage.setItem(key, JSON.stringify(list));
      } catch (_) { /* storage blocked */ }
      console.info("[Winner form · demo mode] ยังไม่ได้ตั้งค่า formEndpoint ใน js/config.js", data);
      await new Promise((r) => setTimeout(r, 600));
      return { demo: true };
    }
    // Google Apps Script ไม่รองรับ CORS preflight → ส่งแบบ no-cors (form-urlencoded)
    await fetch(CFG.formEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: new URLSearchParams(data).toString()
    });
    return { demo: false };
  }

  /* กล่องแนบไฟล์ (ใช้ event delegation จึงรองรับกล่องที่เพิ่มทีหลังด้วย): แสดงชื่อไฟล์ + ลากไฟล์มาวาง */
  const EMPTY_FILE_TEXT = "เลือกไฟล์ หรือลากไฟล์มาวางที่นี่";
  function showFile(drop) {
    const input = drop.querySelector('input[type="file"]');
    const f = input.files[0];
    const size = f && (f.size < 1048576 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1048576).toFixed(1)} MB`);
    drop.querySelector(".file-name").textContent = f ? `${f.name} (${size})` : (drop.dataset.empty || EMPTY_FILE_TEXT);
    drop.classList.toggle("has-file", !!f);
  }
  document.addEventListener("change", (e) => {
    const drop = e.target.closest?.(".file-drop");
    if (drop && e.target.type === "file") showFile(drop);
  });
  ["dragenter", "dragover"].forEach((t) => document.addEventListener(t, (e) => {
    const drop = e.target.closest?.(".file-drop");
    if (drop) { e.preventDefault(); drop.classList.add("drag"); }
  }));
  document.addEventListener("dragleave", (e) => e.target.closest?.(".file-drop")?.classList.remove("drag"));
  document.addEventListener("drop", (e) => {
    const drop = e.target.closest?.(".file-drop");
    if (!drop) return;
    e.preventDefault();
    drop.classList.remove("drag");
    const input = drop.querySelector('input[type="file"]');
    if (input.disabled || !e.dataTransfer.files.length) return;
    input.files = e.dataTransfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  document.addEventListener("reset", (e) => setTimeout(() => e.target.querySelectorAll?.(".file-drop").forEach(showFile)), true);

  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.noValidate = true;
    form.addEventListener("input", (e) => {
      const el = e.target;
      // ช่องภาษาอังกฤษล้วน: ตัดตัวอักษรที่ไม่ใช่ภาษาอังกฤษออกทันที แล้วเตือน
      if (el.dataset && "enOnly" in el.dataset) {
        const clean = el.value.replace(/[^A-Za-z .'-]/g, "").replace(/ {2,}/g, " ");
        if (clean !== el.value) {
          const pos = Math.max(0, (el.selectionStart || clean.length) - (el.value.length - clean.length));
          el.value = clean;
          try { el.setSelectionRange(pos, pos); } catch (err) {}
          setInvalid(el, msgs(form).enOnly);
          return;
        }
      }
      clearInvalid(el);
    });
    form.addEventListener("change", (e) => clearInvalid(e.target));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const btn = form.querySelector('[type="submit"]');
      const label = btn.innerHTML;
      const card = form.closest(".form-card");
      const M = msgs(form);
      btn.disabled = true;
      btn.innerHTML = `<span class="btn-spin"></span> ${M.sending}`;
      // หน้าจอ Loading ทับฟอร์ม ระหว่างอัปโหลดไฟล์/ส่งข้อมูล
      let overlay = card.querySelector(".form-loading");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "form-loading";
        overlay.setAttribute("role", "status");
        overlay.setAttribute("aria-live", "polite");
        overlay.innerHTML = `<div class="form-loading-box"><span class="spin"></span><b>${M.overlay}</b><small>${M.wait}</small></div>`;
        card.appendChild(overlay);
      }
      card.classList.add("sending");
      try {
        const res = await send(await collect(form));
        card.classList.add("done");
        const note = card.querySelector(".demo-note");
        if (note) note.hidden = !res.demo;
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        form.reset();
      } catch (err) {
        console.error(err);
        showToast(M.fail);
      } finally {
        card.classList.remove("sending");
        btn.disabled = false;
        btn.innerHTML = label;
      }
    });
  });

  document.querySelectorAll("[data-form-again]").forEach((b) =>
    b.addEventListener("click", () => b.closest(".form-card").classList.remove("done"))
  );
})();
