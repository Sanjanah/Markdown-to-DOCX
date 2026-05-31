import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDocx from "remark-docx";
import * as fs from "fs";
import { Paragraph, Table, TableCell, TableRow, AlignmentType, WidthType, BorderStyle } from "docx";

const tablePlugin = async () => {
  return {
    table: (node: any, ctx: any) => {
      console.log('ctx.width:', ctx.width); // Let's check this
      
      const tableNode = node;
      const textAlign = tableNode.align?.map((a: string | null) => {
        switch (a) {
          case "left":
            return AlignmentType.LEFT;
          case "right":
            return AlignmentType.RIGHT;
          case "center":
            return AlignmentType.CENTER;
          default:
            return AlignmentType.LEFT;
        }
      });

      const borderConfig = {
        style: BorderStyle.SINGLE,
        size: 4,
        color: "000000",
      };

      const columnLength = tableNode.children[0]?.children?.length || 1;
      const columnWidth = 100 / columnLength;

      const options = {
        width: { size: "100%", type: WidthType.PERCENTAGE },
        borders: {
          top: borderConfig,
          bottom: borderConfig,
          left: borderConfig,
          right: borderConfig,
          insideHorizontal: borderConfig,
          insideVertical: borderConfig,
        },
        rows: tableNode.children.map((r: any, rowIndex: number) => {
          return new TableRow({
            children: r.children.map((c: any, i: number) => {
              const alignment = textAlign?.[i] ?? AlignmentType.LEFT;
              const shading = rowIndex === 0 ? { fill: "D9D9D9" } : undefined;

              return new TableCell({
                shading,
                width: { size: `${columnWidth}%`, type: WidthType.PERCENTAGE },
                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    alignment,
                    children: ctx.render(c.children, { ...ctx, rtl: undefined }),
                  }),
                ],
              });
            }),
          });
        }),
      };

      return new Table(options) as any;
    },
  };
};

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkDocx, {
  plugins: [tablePlugin],
});

(async () => {
  const doc = await processor.process("This is a test. \n\n| a | b |\n|--|--|\n| 1 | 2 |");
  const arrayBuffer = await doc.result as unknown as ArrayBuffer;
  fs.writeFileSync("test.docx", Buffer.from(arrayBuffer));
})();
