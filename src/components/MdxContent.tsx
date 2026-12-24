import { isValidElement, type ComponentProps, type ComponentType } from 'react';
import { CodeBlock } from './CodeBlock';
import { RadixIPPlayground } from './InteractivePlaygrounds/RadixIPPlayground';
import { StorefrontPlayground } from './InteractivePlaygrounds/StorefrontPlayground';
import { PgStreamVisualizer } from './InteractivePlaygrounds/PgStreamVisualizer';
import { SpoolLab } from './InteractivePlaygrounds/SpoolLab';

type CodeProps = ComponentProps<'code'> & {
  'data-label'?: string;
  'data-raw-code'?: string;
};

export const mdxComponents = {
  pre({ children, ...props }: ComponentProps<'pre'>) {
    if (isValidElement<CodeProps>(children)) {
      const { className, children: code, 'data-label': label, 'data-raw-code': raw } = children.props;
      const source = raw ?? (typeof code === 'string' ? code.replace(/\n$/, '') : undefined);
      if (source !== undefined) {
        const language = className?.match(/(?:^|\s)language-(\S+)/)?.[1] ?? 'text';
        return <CodeBlock snippets={[{
          language,
          label: label ?? language,
          code: source,
          highlightedCode: raw === undefined ? undefined : code,
        }]} />;
      }
    }
    return <pre {...props}>{children}</pre>;
  },
  table(props: ComponentProps<'table'>) {
    return <div className="overflow-x-auto"><table {...props} /></div>;
  },
  RadixIPPlayground,
  StorefrontPlayground,
  PgStreamVisualizer,
  SpoolLab,
} satisfies Record<string, ComponentType<any>>;
