/**
 * ============================================================
 *  GOOGLE APPS SCRIPT — ĐỒNG BỘ CHECKLIST ĐÁM CƯỚI 2 THIẾT BỊ
 * ============================================================
 *  Hướng dẫn cài đặt (chỉ làm 1 lần, mất ~2 phút):
 *  1. Tạo 1 file Google Sheet mới tại: https://sheets.new
 *  2. Trên thanh menu chọn: Tiện ích mở rộng (Extensions) → Apps Script.
 *  3. Xóa hết code mẫu, dán toàn bộ nội dung file này vào → bấm Lưu (Ctrl + S).
 *  4. Bấm nút "Triển khai" (Deploy) → "Tùy chọn triển khai mới" (New deployment):
 *     - Chọn loại: Ứng dụng web (Web app)
 *     - Thực thi dưới dạng (Execute as): Tôi (Me)
 *     - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *     → Bấm Triển khai (Deploy) → Cấp quyền (Authorize) cho tài khoản Google của bạn.
 *  5. Copy đường dẫn Web App (dạng https://script.google.com/macros/s/.../exec)
 *     và dán vào `googleSheetUrl` trong file `data.js` (hoặc dán trong mục
 *     "Sao lưu / Xuất → Đồng bộ Google Sheet" trên web).
 */

const STATE_SHEET_NAME = "_AppState";
const TABLE_SHEET_NAME = "Checklist";

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "get";
    if (action === "ping") {
      return jsonResponse({ ok: true, message: "Kết nối Google Sheet thành công!" });
    }

    const stored = readStoredState();
    return jsonResponse({
      ok: true,
      hasData: Boolean(stored.data),
      version: stored.version,
      updatedAt: stored.updatedAt,
      data: stored.data
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw) {
      return jsonResponse({ ok: false, error: "Không có dữ liệu gửi lên" });
    }

    const payload = JSON.parse(raw);
    if (!payload || !payload.data || !Array.isArray(payload.data.categories)) {
      return jsonResponse({ ok: false, error: "Cấu trúc dữ liệu không hợp lệ" });
    }

    const current = readStoredState();
    const baseVersion = Number(payload.baseVersion) || 0;
    const force = Boolean(payload.force);

    // Phát hiện xung đột nếu máy kia vừa lưu bản mới hơn
    if (!force && current.version > 0 && baseVersion < current.version) {
      return jsonResponse({
        ok: false,
        conflict: true,
        serverVersion: current.version,
        updatedAt: current.updatedAt,
        data: current.data
      });
    }

    const nextVersion = current.version + 1;
    const updatedAt = new Date().toISOString();

    writeStoredState(payload.data, nextVersion, updatedAt);
    writeReadableChecklistSheet(payload.data, updatedAt);

    return jsonResponse({
      ok: true,
      version: nextVersion,
      updatedAt: updatedAt
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateStateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(STATE_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(STATE_SHEET_NAME);
    sheet.getRange("A1:C1").setValues([["version", "updatedAt", "chunkCount"]]);
    sheet.getRange("A2:C2").setValues([[0, "", 0]]);
    try {
      sheet.hideSheet();
    } catch (_) {}
  }
  return sheet;
}

function readStoredState() {
  const sheet = getOrCreateStateSheet();
  const meta = sheet.getRange("A2:C2").getValues()[0];
  const version = Number(meta[0]) || 0;
  const updatedAt = String(meta[1] || "");
  const chunkCount = Number(meta[2]) || 0;

  if (version === 0 || chunkCount === 0) {
    return { version: 0, updatedAt: "", data: null };
  }

  const chunkValues = sheet.getRange(3, 1, chunkCount, 1).getValues();
  const jsonText = chunkValues.map(function (r) { return String(r[0] || ""); }).join("");
  if (!jsonText) {
    return { version: 0, updatedAt: "", data: null };
  }

  return {
    version: version,
    updatedAt: updatedAt,
    data: JSON.parse(jsonText)
  };
}

function writeStoredState(data, version, updatedAt) {
  const sheet = getOrCreateStateSheet();
  const jsonText = JSON.stringify(data);

  // Chia nhỏ thành từng đoạn 40.000 ký tự để không vượt giới hạn 50.000 ký tự/ô của Google Sheets
  const CHUNK_SIZE = 40000;
  const chunks = [];
  for (var i = 0; i < jsonText.length; i += CHUNK_SIZE) {
    chunks.push([jsonText.slice(i, i + CHUNK_SIZE)]);
  }

  const lastRow = sheet.getLastRow();
  if (lastRow >= 3) {
    sheet.getRange(3, 1, lastRow - 2, 1).clearContent();
  }

  sheet.getRange("A2:C2").setValues([[version, updatedAt, chunks.length]]);
  if (chunks.length > 0) {
    sheet.getRange(3, 1, chunks.length, 1).setValues(chunks);
  }
}

function writeReadableChecklistSheet(data, updatedAt) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(TABLE_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TABLE_SHEET_NAME, 0);
  }

  const title = (data.meta && data.meta.title) || "CHECKLIST ĐÁM CƯỚI";
  const weddingDate = (data.meta && data.meta.weddingDate) || "";
  const currentFunds = Number(data.budget && data.budget.currentFunds) || 0;
  const expectedGifts = Number(data.budget && data.budget.expectedGifts) || 0;

  const statusMap = {
    "": "Chưa làm",
    doing: "Đang làm",
    done: "Hoàn thành"
  };

  const rows = [];
  rows.push([
    title + (weddingDate ? " — Ngày cưới: " + weddingDate : "") + " (Cập nhật: " + updatedAt + ")",
    "", "", "", "", "", "", "", "", "", "", ""
  ]);
  rows.push([
    "STT",
    "Hạng mục lớn",
    "Hạng mục nhỏ",
    "Tình trạng",
    "Người thực hiện",
    "Dự kiến chi",
    "Thực chi",
    "Đặt cọc",
    "Đã TT thêm",
    "Còn phải trả",
    "Deadline",
    "Liên hệ / Ghi chú"
  ]);

  let totalEst = 0;
  let totalAct = 0;
  let totalDep = 0;
  let totalPaid = 0;
  let totalRem = 0;
  let totalEffective = 0;

  (data.categories || []).forEach(function (cat, catIdx) {
    (cat.items || []).forEach(function (item, subIdx) {
      const est = Number(item.estimated) || 0;
      const act = Number(item.actual) || 0;
      const dep = Number(item.deposit) || 0;
      const paid = Number(item.paid) || 0;
      const base = act > 0 ? act : est;
      const rem = Math.max(0, base - dep - paid);

      totalEst += est;
      totalAct += act;
      totalDep += dep;
      totalPaid += paid;
      totalRem += rem;
      totalEffective += base;

      rows.push([
        (catIdx + 1) + "." + (subIdx + 1),
        cat.name || "",
        item.name || "",
        statusMap[item.status || ""] || "Chưa làm",
        item.assignee || "",
        est,
        act,
        dep,
        paid,
        rem,
        item.deadline || "",
        item.contact || ""
      ]);
    });
  });

  const totalRowIdx = rows.length + 1;
  rows.push([
    "",
    "TỔNG CỘNG",
    "",
    "",
    "",
    totalEst,
    totalAct,
    totalDep,
    totalPaid,
    totalRem,
    "",
    ""
  ]);

  rows.push(["", "", "", "", "", "", "", "", "", "", "", ""]);
  rows.push(["", "Tiền đang có (Ban đầu trước cưới)", "", "", "", currentFunds, "", "", "", "", "", ""]);
  rows.push(["", "Tiền mặt hiện còn (Ban đầu - Đã cọc - Đã TT)", "", "", "", currentFunds - totalDep - totalPaid, "", "", "", "", "", ""]);
  rows.push(["", "Cân đối so với tiền ban đầu (Ban đầu - Tổng chi)", "", "", "", currentFunds - totalEffective, "", "", "", "", "", ""]);
  rows.push(["", "Tiền mừng dự tính (Thu trong tiệc)", "", "", "", expectedGifts, "", "", "", "", "", ""]);
  rows.push(["", "Tham khảo sau cưới (Ban đầu + Tiền mừng - Tổng chi)", "", "", "", currentFunds + expectedGifts - totalEffective, "", "", "", "", "", ""]);

  sheet.clear();
  sheet.getRange(1, 1, rows.length, 12).setValues(rows);

  // Định dạng đẹp dễ đọc trực tiếp trên Google Sheets
  sheet.getRange("A1:L1").merge().setBackground("#F9F0EC").setFontWeight("bold").setFontSize(11);
  sheet.getRange("A2:I2").setBackground("#582633").setFontColor("#FFFFFF").setFontWeight("bold");
  sheet.getRange("J2:L2").setBackground("#8A5E32").setFontColor("#FFFFFF").setFontWeight("bold");
  sheet.getRange(totalRowIdx, 1, 1, 12).setBackground("#F3E7DC").setFontWeight("bold");
  if (rows.length >= 3) {
    sheet.getRange(3, 6, rows.length - 2, 5).setNumberFormat("#,##0");
  }
  sheet.setFrozenRows(2);
}
