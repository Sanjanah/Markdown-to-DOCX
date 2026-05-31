import JSZip from "jszip";
import * as fs from "fs";

(async () => {
    const data = fs.readFileSync("test.docx");
    const zip = await JSZip.loadAsync(data);
    const xml = await zip.file("word/document.xml").async("text");
    console.log(xml);
})();
