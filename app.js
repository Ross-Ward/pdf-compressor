/* FOUNDRY-BUILT · PDF Compressor — Foundry Tools (web). Uses PdfReadCore (+ZipCore).
   Parses the PDF and rewrites it with a clean, compact structure (single fresh xref, dropped
   orphan/incremental-update cruft, normalized objects). Realistic savings come from PDFs with
   bloated/multiply-revised structure; image-heavy PDFs need image re-encode (roadmap). Local. */
(function () {
  "use strict";
  const { el, download, dropzone, bytes, readFile } = RW;
  const app = document.getElementById("app");

  function render() {
    const dz = el("div.rw-drop", null, "Drop a PDF, or click to choose.");
    dropzone(dz, run, { accept: ".pdf,application/pdf" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("p.rw-note", { style: { marginTop: ".6rem" } }, "Rewrites the PDF with a compact, single-xref structure — best savings on PDFs bloated by repeated edits/revisions. Image-heavy PDFs need image re-encoding (planned)."),
      el("div", { id: "out", style: { marginTop: ".8rem" } })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    document.getElementById("out").replaceChildren(el("p.rw-note", null, "Drop a PDF to compress."));
  }
  async function run(files) {
    const f = files[0], out = document.getElementById("out");
    out.replaceChildren(el("p.rw-note", null, "Rewriting…"));
    try {
      const orig = new Uint8Array(await readFile(f, "buffer"));
      const doc = PdfReadCore.load(orig);
      const compact = PdfReadCore.assemble([{ doc, pages: null }]);
      const saved = orig.length - compact.length, pct = Math.round(saved / orig.length * 100);
      const result = saved > 0 ? compact : orig; // never produce a bigger file
      out.replaceChildren(
        el("p", null, `Original: `, el("b", null, bytes(orig.length)), ` → Compacted: `, el("b", null, bytes(result.length)), " ",
          el("b", { class: pct > 0 ? "rw-ok" : "rw-warn" }, pct > 0 ? `(−${pct}%)` : "(already compact)")),
        el("button.rw-btn", { onclick: () => download(new Blob([result], { type: "application/pdf" }), f.name.replace(/\.pdf$/i, "") + "-compressed.pdf") }, "Download PDF"),
        pct <= 0 ? el("p.rw-note", null, "This PDF is already structurally compact — most of its size is content (text/images), which needs image re-encoding to shrink further.") : "");
    } catch (e) { out.replaceChildren(el("p.rw-err", null, e.message)); }
  }
  render();
})();
