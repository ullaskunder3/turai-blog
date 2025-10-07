export interface MDXFile {
  path: string;
  name: string;
  content?: string;
}

export interface MDXMetadata {
  title: string;
  subtitle: string;
  id: number;
  date: string;
  tag: string[];
  prev?: string;
  next?: string;
}

export interface PostExport {
  id: number;
  title: string;
  slug: string;
  date: string;
  tags: string[];
  subtitle: string;
}
