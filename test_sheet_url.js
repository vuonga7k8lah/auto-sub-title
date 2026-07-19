const url = process.argv[2];

if (!url) {
  console.error("Usage: node test_sheet_url.js '<google-sheet-url>'");
  process.exit(1);
}

const id = url.match(/\/spreadsheets\/d\/([^/]+)/)?.[1];
const gid = url.match(/[?#&]gid=(\d+)/)?.[1] || "0";

if (!id) {
  console.error("Link Google Sheet không đúng định dạng.");
  process.exit(1);
}

fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&gid=${gid}`)
  .then(async (res) => {
    const text = await res.text();
    if (!res.ok || /^\s*</.test(text)) {
      throw new Error("Sheet chưa public hoặc đang yêu cầu đăng nhập.");
    }
    console.log(text.split(/\r?\n/).slice(0, 5).join("\n"));
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
