import { isValidElement, type ComponentProps, type ComponentType } from 'react';
import { CodeBlock } from './CodeBlock';
import { RadixIPPlayground } from './InteractivePlaygrounds/RadixIPPlayground';
import { StorefrontPlayground } from './InteractivePlaygrounds/StorefrontPlayground';
import { PgStreamVisualizer } from './InteractivePlaygrounds/PgStreamVisualizer';

type CodeProps = ComponentProps<'code'> & { 'data-label'?: string };

export const mdxComponents = {
  pre({ children, ...props }: ComponentProps<'pre'>) {
    if (!isValidElement<CodeProps>(children) || typeof children.props.children !== 'string') {
      return <pre {...props}>{children}</pre>;
    }
    const { className, children: code, 'data-label': label } = children.props;
    const language = className?.replace(/^language-/, '') ?? 'text';
    return <CodeBlock snippets={[{ language, label: label ?? language, code: code.replace(/\n$/, '') }]} />;
  },
  table(props: ComponentProps<'table'>) {
    return <div className="overflow-x-auto"><table {...props} /></div>;
  },
  RadixIPPlayground,
  StorefrontPlayground,
  PgStreamVisualizer,
} satisfies Record<string, ComponentType<any>>;
