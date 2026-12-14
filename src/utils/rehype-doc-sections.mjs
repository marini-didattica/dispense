/**
 * Wrap the top-level content of a docs entry in one `<section>` per `<h2>`.
 * The docs shell shows one section at a time and uses `data-section-slug` to
 * match a section with the entry in the left section navigation.
 */
export default function rehypeDocSections() {
  return (tree) => {
    if (!tree || !Array.isArray(tree.children)) return;

    const original = tree.children;
    const sections = [];
    const preamble = [];
    let current = null;

    const headingSlug = (node) => {
      const id = node.properties?.id;
      if (typeof id === 'string') return id;
      if (Array.isArray(id)) return id.join(' ');
      return '';
    };

    const isBlank = (node) => node.type === 'text' && !String(node.value).trim();

    for (const node of original) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const number = String(sections.length + 1).padStart(2, '0');
        node.properties = node.properties ?? {};
        node.properties['data-section-number'] = number;
        current = {
          type: 'element',
          tagName: 'section',
          properties: {
            className: ['doc-section'],
            'data-section-slug': headingSlug(node),
            'data-section-number': number,
          },
          children: [node],
        };
        sections.push(current);
      } else if (current) {
        current.children.push(node);
      } else if (!isBlank(node)) {
        // Content before the first H2 is unexpected in the authoring format,
        // but keep it inside the first section rather than dropping it.
        preamble.push(node);
      }
    }

    if (sections.length === 0) return;

    if (preamble.length > 0) {
      const [heading, ...rest] = sections[0].children;
      sections[0].children = [heading, ...preamble, ...rest];
    }

    tree.children = sections;
  };
}
