import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDocx from "remark-docx";
import { saveAs } from "file-saver";
import { Paragraph, Table, TableCell, TableRow, AlignmentType, WidthType, BorderStyle } from "docx";
import type { RemarkDocxPlugin } from "remark-docx/lib/types";
import type { Table as ASTTable, TableRow as ASTTableRow, TableCell as ASTTableCell } from "mdast";

export interface ConvertOptions {
  includeTableBorders?: boolean;
  baseFont?: string;
}

export async function convertMarkdownToDocx(markdownText: string, filename: string, options: ConvertOptions = {}): Promise<void> {
  const { includeTableBorders = true, baseFont = "Aptos" } = options;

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

        const borderConfig: any = includeTableBorders
          ? {
              style: BorderStyle.SINGLE,
              size: 4,
              color: "000000",
            }
          : {
              style: BorderStyle.NONE,
            };

        const columnLength = tableNode.children[0]?.children?.length || 1;
        const columnWidth = Math.round((ctx.width || 9026) / columnLength);

        const tableOptions = {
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

                // Top row gets a light gray background if borders are enabled, or maybe always?
                // Actually if borders are disabled, maybe no shading? Let's clear shading if no borders, or we can keep it. Keep it for now.
                const shading = rowIndex === 0 ? { fill: "D9D9D9" } : undefined;

                return new TableCell({
                  shading,
                  width: { size: columnWidth, type: WidthType.DXA },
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

        return new Table(tableOptions) as any;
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
              font: baseFont,
            },
          },
        },
      },
      plugins: [tablePlugin],
    });

  const doc = await processor.process(markdownText);
  const arrayBuffer = await doc.result;
  
  if (arrayBuffer instanceof ArrayBuffer) {
    const blob = new Blob([arrayBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    saveAs(blob, filename);
  } else {
    throw new Error("Failed to generate DOCX format: arrayBuffer is not an ArrayBuffer.");
  }
}
