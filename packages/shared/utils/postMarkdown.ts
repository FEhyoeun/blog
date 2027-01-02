import type { Processor } from "unified";
import type { Parents, Root, RootContent } from "mdast";

export const minFontSize = 10;
export const maxFontSize = 64;

function format(parent: Parents) {
  parent.children = parent.children.flatMap((node): RootContent[] => {
    if (node.type === "text" && /[\r\n]/.test(node.value)) {
      return node.value.split(/\r\n?|\n/).flatMap((value, index): RootContent[] => {
        const text = { type: "text", value } as const;
        return index ? [{ type: "break" }, text] : [text];
      });
    }

    if (node.type === "link" && node.url.startsWith("size:")) {
      const px = Number(/^size:(\d{2})px$/.exec(node.url)?.[1]);
      const size = node.url === "size:large" ? "1.5em"
        : px >= minFontSize && px <= maxFontSize ? `${px}px` : null;
      if (size) {
        node.data = {
          hName: "span",
          hProperties: { href: null, style: `font-size: ${size}` },
        };
      }
    }
    if ("children" in node) format(node);
    return [node];
  });
}

// Markdown discards empty lines between blocks. Recover them from source positions.
function blankLines(count: number): RootContent[] {
  if (count < 1) return [];
  return [{
    type: "paragraph",
    children: [],
    data: {
      hName: "div",
      hProperties: { className: ["post-blank-lines"], ariaHidden: true, style: `height: ${count}lh` },
    },
  }];
}

// CommonMark folds unindented text into the preceding item (lazy continuation).
// Split only actual list items, leaving code blocks and indented children intact.
export function remarkPostFormatting(this: Processor) {
  return (tree: Root, file: { toString(): string }) => {
    const lines = file.toString().split(/\r\n?|\n/);
    // Track the next block’s line in the re-parsed source so no visual gap is added.
    const separators = new Set<number>();
    for (const block of tree.children) {
      if (block.type !== "list" || block.ordered) continue;
      for (const item of block.children) {
        if (!item.position) continue;
        const { start, end } = item.position;
        for (let i = start.line; i < end.line; i++) {
          if (/^\S/.test(lines[i])) {
            lines[i] = "\n" + lines[i];
            separators.add(i + separators.size + 2);
            break;
          }
        }
      }
    }
    if (separators.size) tree = this.parse(lines.join("\n")) as Root;

    format(tree);
    let lastLine = 0;
    tree.children = tree.children.flatMap((node) => {
      if (!node.position) return [node];
      const line = node.position.start.line;
      const gap = line - lastLine - 1 - (separators.has(line) ? 1 : 0);
      lastLine = node.position.end.line;
      return [...blankLines(gap), node];
    });
    tree.children.push(...blankLines((tree.position?.end.line ?? lastLine) - lastLine));
    return tree;
  };
}
