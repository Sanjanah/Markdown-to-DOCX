import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDocx from "remark-docx";
import { saveAs } from "file-saver";
import { Paragraph, Table, TableCell, TableRow, AlignmentType, WidthType, BorderStyle } from "docx";
import type { RemarkDocxPlugin } from "remark-docx/lib/types";
import type { Table as ASTTable, TableRow as ASTTableRow, TableCell as ASTTableCell } from "mdast";

const tablePlugin: RemarkDocxPlugin = async () => {
  return {
    table: (node: unknown, ctx: any) => {
      const tableNode = node as ASTTable;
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
      const columnWidth = ctx.width / columnLength;

      const options = {
        width: { size: "100%", type: WidthType.PERCENTAGE },
        columnWidths: Array.from({ length: columnLength }).map(() => columnWidth),
        borders: {
          top: borderConfig,
          bottom: borderConfig,
          left: borderConfig,
          right: borderConfig,
          insideHorizontal: borderConfig,
          insideVertical: borderConfig,
        },
        rows: tableNode.children.map((r: ASTTableRow, rowIndex: number) => {
          return new TableRow({
            children: r.children.map((c: ASTTableCell, i: number) => {
              const alignment = textAlign?.[i] ?? AlignmentType.LEFT;

              // Top row gets a light gray background
              const shading = rowIndex === 0 ? { fill: "D9D9D9" } : undefined;

              return new TableCell({
                shading,
                width: { size: `${100 / columnLength}%`, type: WidthType.PERCENTAGE },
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

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDocx, {
    styles: {
      default: {
        document: {
          run: {
            font: "Aptos",
          },
        },
      },
    },
    plugins: [tablePlugin],
  });

export async function convertMarkdownToDocx(markdownText: string, filename: string): Promise<void> {

  const doc = await processor.process(markdownText);
  const arrayBuffer = await doc.result;
  
  if (arrayBuffer instanceof ArrayBuffer) {
    const blob = new Blob([arrayBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    saveAs(blob, filename);
  } else {
    throw new Error("Failed to generate DOCX format: arrayBuffer is not an ArrayBuffer.");
  }
}
