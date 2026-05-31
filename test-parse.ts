import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";

const tree = unified().use(remarkParse).use(remarkGfm).parse("| a | b |\n|--|--|\n| **1** | 2 |");
console.log(JSON.stringify(tree, null, 2));
