import { MDXMetadata, PostExport } from '../types';

export function parseFrontmatter(content: string): { metadata: Partial<MDXMetadata>; body: string } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return { metadata: {}, body: content };
  }

  const [, frontmatterStr, body] = match;
  const metadata: Partial<MDXMetadata> = {};

  const lines = frontmatterStr.split('\n');
  let currentKey: string | null = null;
  let currentArray: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('- ')) {
      if (currentKey && currentKey === 'tag') {
        currentArray.push(trimmed.substring(2).trim());
      }
    } else if (trimmed.includes(':')) {
      if (currentKey === 'tag' && currentArray.length > 0) {
        metadata.tag = currentArray;
        currentArray = [];
      }

      const colonIndex = trimmed.indexOf(':');
      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim().replace(/^['"]|['"]$/g, '');

      currentKey = key;

      if (key === 'tag') {
        currentArray = [];
      } else if (key === 'id') {
        metadata[key] = parseInt(value, 10);
      } else {
        metadata[key as keyof MDXMetadata] = value as any;
      }
    }
  }

  if (currentKey === 'tag' && currentArray.length > 0) {
    metadata.tag = currentArray;
  }

  return { metadata, body };
}

export function createFrontmatter(metadata: Partial<MDXMetadata>): string {
  let frontmatter = '---\n';

  if (metadata.title) frontmatter += `title: ${metadata.title}\n`;
  if (metadata.subtitle) frontmatter += `subtitle: ${metadata.subtitle}\n`;
  if (metadata.id !== undefined) frontmatter += `id: ${metadata.id}\n`;
  if (metadata.date) frontmatter += `date: '${metadata.date}'\n`;

  if (metadata.tag && metadata.tag.length > 0) {
    frontmatter += 'tag:\n';
    metadata.tag.forEach(tag => {
      frontmatter += `- ${tag}\n`;
    });
  }

  if (metadata.prev) frontmatter += `prev: ${metadata.prev}\n`;
  if (metadata.next) frontmatter += `next: ${metadata.next}\n`;

  frontmatter += '---\n\n';

  return frontmatter;
}

export function convertToPostExport(metadata: Partial<MDXMetadata>, fileName: string): PostExport | null {
  if (!metadata.title || !metadata.id) return null;

  const slug = fileName.replace(/\.mdx?$/, '');

  return {
    id: metadata.id,
    title: metadata.title,
    slug,
    date: metadata.date || new Date().toISOString().split('T')[0],
    tags: metadata.tag || [],
    subtitle: metadata.subtitle || '',
  };
}
