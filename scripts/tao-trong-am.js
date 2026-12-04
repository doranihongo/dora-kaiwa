/**
 * Dựng kaiwa/src/utils/trongam.json: trọng âm (giọng Tokyo) của từ vựng 3 khóa Kaiwa.
 *
 * Nguồn: src/kaiwa/data/trongam.json của dự án dora-nihongo (CHỈ ĐỌC, không ghi gì bên đó).
 * Script chỉ giữ những từ có trong data/kaiwa-lessons/*.json để file gọn.
 *
 * Khóa  = "<word>|<reading || word>" (đúng cột word/reading của kaiwa_lessons).
 * Giá trị: [kana, số trọng âm]  hoặc  { c: [[kana, số], ...] } (cụm nhiều đoạn).
 * Số trọng âm n = xuống giọng sau nhịp thứ n (0 = đọc bằng phẳng, không xuống).
 *
 * Chạy lại sau khi sửa từ vựng: node scripts/tao-trong-am.js [đường-dẫn-trongam.json-của-dora]
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const nguon =
  process.argv[2] || "C:\\Users\\Admin\\Desktop\\dora-nihongo\\src\\kaiwa\\data\\trongam.json";
const dich = path.join(root, "kaiwa", "src", "utils", "trongam.json");
const thuMuc = path.join(root, "data", "kaiwa-lessons");

const goc = JSON.parse(fs.readFileSync(nguon, "utf8"));
const ra = {};
const thieu = [];
let tong = 0;

for (const f of fs.readdirSync(thuMuc).filter((x) => x.endsWith(".json")).sort()) {
  const data = JSON.parse(fs.readFileSync(path.join(thuMuc, f), "utf8"));
  for (const buoi of data.lessons) {
    for (const v of buoi.vocabulary || []) {
      tong += 1;
      const word = String(v.word || "").trim();
      const khoa = `${word}|${String(v.reading || "").trim() || word}`;
      if (goc[khoa]) ra[khoa] = goc[khoa];
      else thieu.push(`${f} buổi ${buoi.sort_order}: ${khoa}`);
    }
  }
}

const sorted = Object.fromEntries(Object.keys(ra).sort().map((k) => [k, ra[k]]));
fs.writeFileSync(dich, JSON.stringify(sorted) + "\n", "utf8");
console.log(`từ vựng: ${tong} (khác nhau: ${Object.keys(sorted).length + thieu.length}) | có trọng âm: ${Object.keys(sorted).length} | thiếu: ${thieu.length}`);
if (thieu.length) console.log(thieu.join("\n"));
console.log(`-> ${path.relative(root, dich)} (${Math.round(fs.statSync(dich).size / 1024)} KB)`);
