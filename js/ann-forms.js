/* =========================================================
   WINNER — ใบสมัครเฉพาะของแต่ละประกาศ (หน้า job-country)
   ประกาศใน jobs-data.js ที่มี form: "<key>" → กด "สมัครตำแหน่งนี้" แล้วขึ้นฟอร์มนี้แทนใบสมัครทั่วไป
   เพิ่มฟอร์มใหม่: เพิ่ม key ใน ANN_FORMS ด้านล่าง (title, html(), init(form))
   ข้อมูลส่งไป Apps Script ด้วย formType = key → ลงแท็บของตัวเองใน Google Sheet
   ========================================================= */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const radios = (name, opts, req = true) => `<div class="choice-row">${opts.map((o, i) =>
    `<label class="choice"><input type="radio" name="${esc(name)}" value="${esc(o)}"${req && i === 0 ? " required" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
  const options = (opts) => `<option value="">— เลือก —</option>${opts.map((o) => `<option>${esc(o)}</option>`).join("")}`;

  const CERTS = [
    "ใบประกาศนียบัตร ผู้ดูแลผู้สูงอายุ (CG 420 ชั่วโมง)",
    "ใบประกาศนียบัตร ผู้ดูแลผู้ใหญ่และผู้สูงอายุ (AGC)",
    "ใบประกาศนียบัตร พนักงานให้การดูแล (NA)",
    "ใบประกาศนียบัตรวิชาชีพ ผู้ช่วยพยาบาล (PN)"
  ];
  const LEVELS = ["ไม่มี", "ระดับ 1", "ระดับ 2", "ระดับ 3", "ระดับ 4", "ระดับ 5"];
  const STUDY = ["การเรียนในชั้นเรียน กับโรงเรียน/สถาบันสอนภาษา (On-site)", "การเรียนผ่านระบบออนไลน์ กับโรงเรียน/สถาบันสอนภาษา (Online)", "เรียนรู้ด้วยตัวเอง"];
  const CRITERIA = ["ค่าใช้จ่าย", "เงินเดือน และ สวัสดิการ", "ความน่าเชื่อถือของบริษัท"];
  const RANK_NAME = "เกณฑ์ตัดสินใจ อันดับ";

  const ANN_FORMS = {
    /* ดูแลผู้สูงอายุที่ไต้หวัน — ตามแบบสำรวจ Google Form เดิมของบริษัท */
    caregiver: {
      title: "ดูแลผู้สูงอายุที่ไต้หวัน",
      html: (c) => `
        <input type="hidden" name="ประเทศ" value="${esc(c.nameTh)} (${esc(c.nameEn)})">
        <input type="hidden" name="ตำแหน่ง" value="ผู้ดูแลผู้สูงอายุ (Caregiver)">
        <div class="form-switch">
          <span class="fs-tag">ใบสมัครเฉพาะประกาศ</span>
          <button type="button" class="fs-back" data-use-form="job">${typeof ICONS !== "undefined" ? ICONS.chevLeft : "‹"} ใช้ใบสมัครงานทั่วไป</button>
        </div>
        <h3>ดูแลผู้สูงอายุที่ไต้หวัน</h3>
        <p class="form-sub">ลงทะเบียนความสนใจตำแหน่งผู้ดูแลผู้สูงอายุ ไม่มีค่าใช้จ่ายและไม่มีข้อผูกมัดใดๆ · ช่องที่มี <span style="color:#e11d48">*</span> จำเป็นต้องกรอก</p>

        <div class="form-group-title"><span class="n">1</span>ข้อมูลผู้สมัคร</div>
        <div class="form-grid">
          <div class="field full"><label for="cg-name">ชื่อ-นามสกุล <span class="req">*</span></label><input id="cg-name" name="ชื่อ-นามสกุล" required autocomplete="name"></div>
          <div class="field"><label for="cg-tel">เบอร์โทรศัพท์ที่ติดต่อได้ <span class="req">*</span></label><input id="cg-tel" type="tel" name="เบอร์โทร" required inputmode="tel" placeholder="08xxxxxxxx"></div>
          <div class="field"><label for="cg-contact">อีเมล หรือ Line ID <span class="req">*</span></label><input id="cg-contact" name="อีเมล หรือ Line ID" required autocomplete="email" placeholder="สำหรับรับข้อมูลงานจากบริษัท"></div>
          <div class="field full"><span class="label">เพศ <span class="req">*</span></span>${radios("เพศ", ["ชาย", "หญิง", "LGBTQ+"])}</div>
          <div class="field full"><span class="label">ช่วงอายุ <span class="req">*</span></span>${radios("ช่วงอายุ", ["20 - 30 ปี", "31 - 40 ปี", "41 - 50 ปี", "มากกว่า 50 ปี"])}</div>
          <div class="field full"><label for="cg-edu">ระดับการศึกษาสูงสุด <span class="req">*</span></label>
            <select id="cg-edu" name="ระดับการศึกษาสูงสุด" required>${options(["ต่ำกว่ามัธยมศึกษาตอนปลายหรือเทียบเท่า", "มัธยมศึกษาตอนปลายหรือเทียบเท่า", "ประกาศนียบัตรวิชาชีพ (ปวช.)", "ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)", "ปริญญาตรีขึ้นไป"])}</select></div>
        </div>

        <div class="form-group-title"><span class="n">2</span>ใบประกาศนียบัตรและประสบการณ์</div>
        <div class="form-grid">
          <div class="field full"><label for="cg-cert">ท่านมีใบประกาศนียบัตรหลักสูตรดูแลผู้ใหญ่และผู้สูงอายุประเภทใด <span class="req">*</span></label>
            <select id="cg-cert" name="ใบประกาศนียบัตรที่มี" required>${options([...CERTS, "ไม่เคยมี", "อื่นๆ"])}</select></div>
          <div class="field full" data-show-when="ใบประกาศนียบัตรที่มี=อื่นๆ" hidden><label for="cg-cert-other">โปรดระบุใบประกาศนียบัตร <span class="req">*</span></label><input id="cg-cert-other" name="ใบประกาศนียบัตรที่มี (ระบุ)" required disabled></div>
          <div class="field full" data-show-when="ใบประกาศนียบัตรที่มี=ไม่เคยมี" hidden><label for="cg-course">ท่านสนใจเรียนหลักสูตรใด <span class="req">*</span></label>
            <select id="cg-course" name="หลักสูตรที่สนใจเรียน" required disabled>${options(CERTS)}</select></div>
          <div class="field full"><span class="label">ปัจจุบันท่านทำงานด้านการดูแลผู้สูงอายุหรือผู้ป่วยหรือไม่ <span class="req">*</span></span>${radios("ปัจจุบันทำงานด้านการดูแล", ["ปัจจุบันทำอยู่", "ไม่ได้ทำ"])}</div>
          <div class="field full"><span class="label">ประสบการณ์ในการดูแลผู้สูงอายุหรือผู้ป่วย <span class="req">*</span></span>${radios("ประสบการณ์การดูแล", ["ไม่เคยมีประสบการณ์", "น้อยกว่า 1 ปี", "1 - 5 ปี", "มากกว่า 5 ปี"])}</div>
        </div>

        <div class="form-group-title"><span class="n">3</span>ภาษา</div>
        <p class="exp-hint">ความสามารถในการสื่อสาร: ระดับ 1 = น้อยมาก · ระดับ 5 = มากที่สุด</p>
        <div class="form-grid">
          <div class="field full"><span class="label">ภาษาจีน <span class="req">*</span></span>${radios("ภาษาจีน (ระดับ)", LEVELS)}</div>
          <div class="field full"><span class="label">ภาษาอังกฤษ <span class="req">*</span></span>${radios("ภาษาอังกฤษ (ระดับ)", LEVELS)}</div>
          <div class="field"><label for="cg-study-cn">ถ้ายังไม่มีพื้นฐาน สนใจเรียนภาษาจีนแบบใด <span class="req">*</span></label><select id="cg-study-cn" name="รูปแบบเรียนภาษาจีน" required>${options(STUDY)}</select></div>
          <div class="field"><label for="cg-study-en">สนใจเรียนภาษาอังกฤษแบบใด <span class="req">*</span></label><select id="cg-study-en" name="รูปแบบเรียนภาษาอังกฤษ" required>${options(STUDY)}</select></div>
        </div>

        <div class="form-group-title"><span class="n">4</span>ความสนใจและการตัดสินใจ</div>
        <div class="form-grid">
          <div class="field full"><span class="label">ท่านสนใจไปทำงานที่ไต้หวันในตำแหน่งนี้มากน้อยเพียงใด <span class="req">*</span></span>
            <div class="scale-row"><small>สนใจน้อยที่สุด</small>${radios("ระดับความสนใจ (1-5)", ["1", "2", "3", "4", "5"])}<small>สนใจมากที่สุด</small></div></div>
          <div class="field full rank-field">
            <span class="label">เกณฑ์ในการตัดสินใจเข้ารับการอบรมเพื่อเตรียมความพร้อมไปทำงานไต้หวัน <span class="req">*</span></span>
            <p class="exp-hint">กดเลือกเรียงตามความสำคัญ — กดอันแรก = <b>อันดับ 1 (สำคัญที่สุด)</b> แล้วไล่ลงมาจนครบ 3 อันดับ · กดซ้ำเพื่อยกเลิก</p>
            <div class="rank-list">${CRITERIA.map((c) => `<button type="button" class="rank-item" data-value="${esc(c)}" aria-pressed="false"><span class="rank-no" aria-hidden="true"></span><span class="rank-text">${esc(c)}</span></button>`).join("")}</div>
            <div class="rank-foot"><span class="rank-status" aria-live="polite"></span><button type="button" class="rank-reset" hidden>เริ่มเรียงใหม่</button></div>
            ${CRITERIA.map((_, i) => `<input type="hidden" name="${RANK_NAME} ${i + 1}">`).join("")}
            <input class="rank-check" tabindex="-1" aria-hidden="true" required data-msg="กรุณาเรียงเกณฑ์ให้ครบ 3 อันดับ">
          </div>
          <div class="field full"><span class="label">ท่านตั้งใจเริ่มงานในช่วงใด <span class="req">*</span></span>${radios("ช่วงที่ตั้งใจเริ่มงาน", ["ทันที (ภายใน 1-3 เดือน)", "ภายใน 3 - 6 เดือน", "ภายใน 6 เดือน - 1 ปี", "ขอศึกษาข้อมูลเพิ่มเติมก่อน"])}</div>
          <div class="field full"><label for="cg-msg">ข้อเสนอแนะ หรือคำถามเกี่ยวกับการทำงานที่ไต้หวัน</label><textarea id="cg-msg" name="ข้อเสนอแนะ / คำถาม"></textarea></div>
        </div>

        <label class="consent"><input type="checkbox" name="ยินยอม PDPA" value="ยินยอม" required>
          <span>ข้าพเจ้ายินยอมให้ Winner 96 Management Manpower Co.,Ltd เก็บและใช้ข้อมูลส่วนบุคคลข้างต้น เพื่อการติดต่อกลับและแจ้งข้อมูลงาน ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล (PDPA)</span></label>
        <div class="form-actions">
          <button type="submit" class="btn btn-navy">ส่งใบสมัคร</button>
          <span class="form-note">ไม่มีค่าใช้จ่ายในการลงทะเบียน</span>
        </div>`,

      init(form) {
        /* ช่องที่แสดงตามคำตอบ (select/radio) */
        const blocks = form.querySelectorAll("[data-show-when]");
        const sync = () => blocks.forEach((b) => {
          const [name, val] = b.dataset.showWhen.split("=");
          const el = form.querySelector(`[name="${CSS.escape(name)}"]`);
          const on = el && (el.type === "radio" ? !!form.querySelector(`[name="${CSS.escape(name)}"][value="${CSS.escape(val)}"]:checked`) : el.value === val);
          b.hidden = !on;
          b.querySelectorAll("input, select, textarea").forEach((x) => (x.disabled = !on));
        });
        form.addEventListener("change", sync);

        /* จัดอันดับเกณฑ์: กดตามลำดับ → อันดับ 1, 2, 3 */
        const items = [...form.querySelectorAll(".rank-item")];
        const outs = [...form.querySelectorAll(`input[name^="${RANK_NAME}"]`)];
        const check = form.querySelector(".rank-check");
        const status = form.querySelector(".rank-status"), reset = form.querySelector(".rank-reset");
        let order = [];
        const render = () => {
          items.forEach((b) => {
            const n = order.indexOf(b.dataset.value) + 1;
            b.querySelector(".rank-no").textContent = n || "";
            b.classList.toggle("on", n > 0);
            b.classList.toggle("first", n === 1);
            b.setAttribute("aria-pressed", n > 0);
            b.setAttribute("aria-label", n ? `${b.dataset.value} — อันดับ ${n}` : b.dataset.value);
          });
          outs.forEach((o, i) => (o.value = order[i] || ""));
          check.value = order.length === items.length ? "ok" : "";
          status.textContent = order.length === items.length ? "เรียงครบแล้ว ✓" : `เลือกอันดับ ${order.length + 1} ต่อ`;
          status.classList.toggle("done", order.length === items.length);
          reset.hidden = !order.length;
          if (check.value) check.closest(".field").classList.remove("invalid");
        };
        form.addEventListener("click", (e) => {
          const b = e.target.closest(".rank-item");
          if (b) {
            const v = b.dataset.value;
            order = order.includes(v) ? order.filter((x) => x !== v) : [...order, v];
            return render();
          }
          if (e.target.closest(".rank-reset")) { order = []; render(); }
        });
        form.addEventListener("reset", () => setTimeout(() => { order = []; render(); sync(); }));
        render();
        sync();
      }
    }
  };

  /* คำแปลภาษาอังกฤษ (โหมด EN) */
  window.WINNER_I18N?.add({
    "ใบสมัครเฉพาะประกาศ": "Application for this job",
    "ใช้ใบสมัครงานทั่วไป": "Use the general application",
    "ลงทะเบียนความสนใจตำแหน่งผู้ดูแลผู้สูงอายุ ไม่มีค่าใช้จ่ายและไม่มีข้อผูกมัดใดๆ · ช่องที่มี": "Register your interest in the elderly caregiver position. Free and no obligation · Fields marked",
    "จำเป็นต้องกรอก": "are required",
    "ข้อมูลผู้สมัคร": "Applicant details",
    "ชื่อ-นามสกุล": "Full name",
    "เบอร์โทรศัพท์ที่ติดต่อได้": "Contact phone number",
    "อีเมล หรือ Line ID": "Email or LINE ID",
    "สำหรับรับข้อมูลงานจากบริษัท": "To receive job information from us",
    "ช่วงอายุ": "Age range",
    "20 - 30 ปี": "20–30 years", "31 - 40 ปี": "31–40 years", "41 - 50 ปี": "41–50 years", "มากกว่า 50 ปี": "Over 50 years",
    "ต่ำกว่ามัธยมศึกษาตอนปลายหรือเทียบเท่า": "Below upper secondary",
    "มัธยมศึกษาตอนปลายหรือเทียบเท่า": "Upper secondary or equivalent",
    "ประกาศนียบัตรวิชาชีพ (ปวช.)": "Vocational Certificate",
    "ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)": "High Vocational Certificate",
    "ปริญญาตรีขึ้นไป": "Bachelor's degree or higher",
    "ใบประกาศนียบัตรและประสบการณ์": "Certificates and experience",
    "ท่านมีใบประกาศนียบัตรหลักสูตรดูแลผู้ใหญ่และผู้สูงอายุประเภทใด": "Which adult/elderly care certificate do you have?",
    "ใบประกาศนียบัตร ผู้ดูแลผู้สูงอายุ (CG 420 ชั่วโมง)": "Elderly Caregiver Certificate (CG, 420 hours)",
    "ใบประกาศนียบัตร ผู้ดูแลผู้ใหญ่และผู้สูงอายุ (AGC)": "Adult & Geriatric Care Certificate (AGC)",
    "ใบประกาศนียบัตร พนักงานให้การดูแล (NA)": "Nursing Assistant Certificate (NA)",
    "ใบประกาศนียบัตรวิชาชีพ ผู้ช่วยพยาบาล (PN)": "Practical Nurse Certificate (PN)",
    "ไม่เคยมี": "None",
    "โปรดระบุใบประกาศนียบัตร": "Please specify the certificate",
    "ท่านสนใจเรียนหลักสูตรใด": "Which course would you like to take?",
    "ปัจจุบันท่านทำงานด้านการดูแลผู้สูงอายุหรือผู้ป่วยหรือไม่": "Do you currently work in elderly or patient care?",
    "ปัจจุบันทำอยู่": "Yes, currently", "ไม่ได้ทำ": "No",
    "ประสบการณ์ในการดูแลผู้สูงอายุหรือผู้ป่วย": "Experience caring for the elderly or patients",
    "ไม่เคยมีประสบการณ์": "No experience", "น้อยกว่า 1 ปี": "Less than 1 year", "1 - 5 ปี": "1–5 years", "มากกว่า 5 ปี": "Over 5 years",
    "ภาษา": "Languages",
    "ความสามารถในการสื่อสาร: ระดับ 1 = น้อยมาก · ระดับ 5 = มากที่สุด": "Communication skill: level 1 = very little · level 5 = fluent",
    "ภาษาจีน": "Chinese", "ภาษาอังกฤษ": "English",
    "ระดับ 1": "Level 1", "ระดับ 2": "Level 2", "ระดับ 3": "Level 3", "ระดับ 4": "Level 4", "ระดับ 5": "Level 5",
    "ถ้ายังไม่มีพื้นฐาน สนใจเรียนภาษาจีนแบบใด": "If you're new to it, how would you like to learn Chinese?",
    "สนใจเรียนภาษาอังกฤษแบบใด": "How would you like to learn English?",
    "การเรียนในชั้นเรียน กับโรงเรียน/สถาบันสอนภาษา (On-site)": "Classroom at a language school (on-site)",
    "การเรียนผ่านระบบออนไลน์ กับโรงเรียน/สถาบันสอนภาษา (Online)": "Online with a language school",
    "เรียนรู้ด้วยตัวเอง": "Self-study",
    "ความสนใจและการตัดสินใจ": "Interest and priorities",
    "ท่านสนใจไปทำงานที่ไต้หวันในตำแหน่งนี้มากน้อยเพียงใด": "How interested are you in this job in Taiwan?",
    "สนใจน้อยที่สุด": "Least interested", "สนใจมากที่สุด": "Most interested",
    "เกณฑ์ในการตัดสินใจเข้ารับการอบรมเพื่อเตรียมความพร้อมไปทำงานไต้หวัน": "What matters most when deciding to join pre-departure training?",
    "กดเลือกเรียงตามความสำคัญ — กดอันแรก =": "Tap in order of importance — first tap =",
    "อันดับ 1 (สำคัญที่สุด)": "rank 1 (most important)",
    "แล้วไล่ลงมาจนครบ 3 อันดับ · กดซ้ำเพื่อยกเลิก": "then continue until all 3 are ranked · tap again to undo",
    "ค่าใช้จ่าย": "Cost", "เงินเดือน และ สวัสดิการ": "Salary and benefits", "ความน่าเชื่อถือของบริษัท": "Company reliability",
    "เรียงครบแล้ว ✓": "All ranked ✓", "เลือกอันดับ 1 ต่อ": "Choose rank 1", "เลือกอันดับ 2 ต่อ": "Choose rank 2", "เลือกอันดับ 3 ต่อ": "Choose rank 3",
    "เริ่มเรียงใหม่": "Start over",
    "กรุณาเรียงเกณฑ์ให้ครบ 3 อันดับ": "Please rank all 3 items",
    "ท่านตั้งใจเริ่มงานในช่วงใด": "When do you plan to start work?",
    "ทันที (ภายใน 1-3 เดือน)": "Immediately (within 1–3 months)", "ภายใน 3 - 6 เดือน": "Within 3–6 months",
    "ภายใน 6 เดือน - 1 ปี": "Within 6 months – 1 year", "ขอศึกษาข้อมูลเพิ่มเติมก่อน": "I'd like more information first",
    "ข้อเสนอแนะ หรือคำถามเกี่ยวกับการทำงานที่ไต้หวัน": "Suggestions or questions about working in Taiwan",
    "ข้าพเจ้ายินยอมให้ Winner 96 Management Manpower Co.,Ltd เก็บและใช้ข้อมูลส่วนบุคคลข้างต้น เพื่อการติดต่อกลับและแจ้งข้อมูลงาน ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล (PDPA)": "I consent to Winner 96 Management Manpower Co.,Ltd collecting and using the personal data above to contact me and share job information, under Thailand's PDPA.",
    "ไม่มีค่าใช้จ่ายในการลงทะเบียน": "Registration is free",
    "ลงทะเบียนเรียบร้อยแล้ว!": "Registration received!",
    "ลงทะเบียนอีกครั้ง": "Register again"
  });

  window.WINNER_ANN_FORMS = ANN_FORMS;
})();
