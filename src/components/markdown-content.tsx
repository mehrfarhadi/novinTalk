'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { cn } from '@/lib/utils';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div className={cn('prose prose-gray max-w-none dark:prose-invert', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          // Style headings
          h1: ({ node, ...props }) => <h1 className="text-3xl font-bold mb-4" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-2xl font-bold mb-3" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-xl font-bold mb-2" {...props} />,
          // Style links
          a: ({ node, ...props }) => (
            <a
              className="text-blue-600 hover:text-blue-800 underline"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
          // Style code blocks
          code: ({ node, inline, ...props }) => (
            inline ? (
              <code className="bg-gray-100 rounded px-1 py-0.5 text-sm" {...props} />
            ) : (
              <code className="block bg-gray-100 rounded p-4 my-4 overflow-x-auto" {...props} />
            )
          ),
          // Style blockquotes
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-r-4 border-gray-300 pr-4 italic my-4" {...props} />
          ),
          // Style lists
          ul: ({ node, ...props }) => <ul className="list-disc list-inside my-4" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal list-inside my-4" {...props} />,
          // Style images
          img: ({ node, ...props }) => (
            <img
              className="rounded-lg my-4 max-w-full h-auto"
              loading="lazy"
              {...props}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
} 