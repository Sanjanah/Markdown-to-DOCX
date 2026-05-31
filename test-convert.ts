import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDocx from "remark-docx";
import * as fs from "fs";

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkDocx, {
  tableProps: {
    borders: {
      top: { style: "single", size: 1, color: "auto" },
      bottom: { style: "single", size: 1, color: "auto" },
      left: { style: "single", size: 1, color: "auto" },
      right: { style: "single", size: 1, color: "auto" },
      insideHorizontal: { style: "single", size: 1, color: "auto" },
      insideVertical: { style: "single", size: 1, color: "auto" },
    },
    width: {
      size: 100,
      type: "pct",
    },
  },
  styles: {
    default: {
      document: {
        run: {
          font: "Aptos",
        },
      },
    },
  },
});

(async () => {
  const doc = await processor.process("This is a test. \n\n| a | b |\n|--|--|\n| 1 | 2 |");
  const arrayBuffer = await doc.result;
  fs.writeFileSync("test.docx", Buffer.from(arrayBuffer));
})();
