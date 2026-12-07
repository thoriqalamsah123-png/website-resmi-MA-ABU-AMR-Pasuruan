import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  ArticleBlock,
  ImageAlignOption,
  ImageSpacingOption,
  ImageWidthOption,
  TextAlign,
} from '../types';

export function createBlockId(prefix = 'blk'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Strictly validates URLs to prevent javascript:/data: XSS injection in article hyperlinks.
 */
export function sanitizeSafeUrl(rawUrl: string): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Converts legacy plain-text article content into structured ArticleBlock[]
 * so older Firestore articles render cleanly and can be edited seamlessly.
 */
export function parseLegacyContentToBlocks(content?: string): ArticleBlock[] {
  const raw = (content || '').replace(/\r\n/g, '\n').trim();
  if (!raw) {
    return [{ id: createBlockId('p'), type: 'paragraph', text: '', align: 'left' }];
  }

  const chunks = raw.split(/\n{2,}/).map((c) => c.trim()).filter(Boolean);
  const blocks: ArticleBlock[] = [];

  for (const chunk of chunks) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    if (lines.length === 1 && lines[0].startsWith('## ')) {
      blocks.push({
        id: createBlockId('h2'),
        type: 'heading',
        level: 2,
        text: lines[0].slice(3).trim(),
        align: 'left',
      });
      continue;
    }

    if (lines.length === 1 && lines[0].startsWith('### ')) {
      blocks.push({
        id: createBlockId('h3'),
        type: 'heading',
        level: 3,
        text: lines[0].slice(4).trim(),
        align: 'left',
      });
      continue;
    }

    if (lines.every((l) => l.startsWith('> '))) {
      blocks.push({
        id: createBlockId('q'),
        type: 'quote',
        text: lines.map((l) => l.slice(2).trim()).join(' '),
      });
      continue;
    }

    if (lines.every((l) => /^[-*•]\s+/.test(l))) {
      blocks.push({
        id: createBlockId('ul'),
        type: 'list',
        style: 'unordered',
        items: lines.map((l) => l.replace(/^[-*•]\s+/, '').trim()),
      });
      continue;
    }

    if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
      blocks.push({
        id: createBlockId('ol'),
        type: 'list',
        style: 'ordered',
        items: lines.map((l) => l.replace(/^\d+[.)]\s+/, '').trim()),
      });
      continue;
    }

    blocks.push({
      id: createBlockId('p'),
      type: 'paragraph',
      text: lines.join('\n'),
      align: 'left',
    });
  }

  return blocks.length > 0
    ? blocks
    : [{ id: createBlockId('p'), type: 'paragraph', text: raw, align: 'left' }];
}

/**
 * Generates clean plain-text content from structured blocks for search indexing,
 * summary fallback, read-time calculation, and backward compatibility.
 */
export function blocksToPlainText(blocks: ArticleBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading':
          return block.level === 2 ? `## ${block.text}` : `### ${block.text}`;
        case 'paragraph':
          return block.text;
        case 'quote':
          return block.citation ? `> ${block.text} — ${block.citation}` : `> ${block.text}`;
        case 'list':
          return block.items
            .filter((i) => i.trim())
            .map((item, idx) => (block.style === 'ordered' ? `${idx + 1}. ${item}` : `- ${item}`))
            .join('\n');
        case 'image':
          return block.caption ? `[Foto: ${block.caption}]` : '';
        default:
          return '';
      }
    })
    .filter((segment) => segment.trim().length > 0)
    .join('\n\n');
}

export function estimateReadTime(blocksOrText: ArticleBlock[] | string): string {
  const plain = Array.isArray(blocksOrText) ? blocksToPlainText(blocksOrText) : blocksOrText;
  const cleaned = plain
    .replace(/\*\*|__|[*`]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
  const wordCount = cleaned ? cleaned.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(wordCount / 180));
  return `${minutes} min baca`;
}

type InlineToken =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'italic'; value: string }
  | { kind: 'underline'; value: string }
  | { kind: 'link'; label: string; href: string };

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|__[^_]+__|(?<!\*)\*(?!\*)[^*]+\*(?!\*)|\[[^\]]+\]\([^)]+\))/g;

function tokenizeInline(input: string): InlineToken[] {
  if (!input) return [];
  const tokens: InlineToken[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(INLINE_PATTERN)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ kind: 'text', value: input.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**') && raw.length > 4) {
      tokens.push({ kind: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('__') && raw.endsWith('__') && raw.length > 4) {
      tokens.push({ kind: 'underline', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*') && raw.length > 2) {
      tokens.push({ kind: 'italic', value: raw.slice(1, -1) });
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const safeHref = sanitizeSafeUrl(linkMatch[2]);
        if (safeHref) {
          tokens.push({ kind: 'link', label: linkMatch[1], href: safeHref });
        } else {
          tokens.push({ kind: 'text', value: linkMatch[1] });
        }
      } else {
        tokens.push({ kind: 'text', value: raw });
      }
    } else {
      tokens.push({ kind: 'text', value: raw });
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', value: input.slice(lastIndex) });
  }
  return tokens;
}

export const FormattedInlineText: React.FC<{ text: string }> = ({ text }) => {
  const lines = (text || '').split('\n');
  return (
    <>
      {lines.map((line, lineIdx) => {
        const tokens = tokenizeInline(line);
        return (
          <React.Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {tokens.map((tok, idx) => {
              if (tok.kind === 'bold') {
                return (
                  <strong key={idx} className="font-semibold text-[#141923]">
                    {tok.value}
                  </strong>
                );
              }
              if (tok.kind === 'italic') {
                return (
                  <em key={idx} className="italic">
                    {tok.value}
                  </em>
                );
              }
              if (tok.kind === 'underline') {
                return (
                  <span key={idx} className="underline decoration-[#8C6723]/50 underline-offset-4">
                    {tok.value}
                  </span>
                );
              }
              if (tok.kind === 'link') {
                const isExternal = tok.href.startsWith('http');
                return (
                  <a
                    key={idx}
                    href={tok.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="text-[#13294B] font-medium underline decoration-[#B68D40]/60 underline-offset-4 hover:decoration-[#13294B] hover:text-[#0B1B34] transition-colors break-words"
                  >
                    {tok.label}
                  </a>
                );
              }
              return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};

function getTextAlignClass(align?: TextAlign): string {
  switch (align) {
    case 'center':
      return 'text-center';
    case 'right':
      return 'text-right';
    case 'justify':
      return 'text-justify';
    default:
      return 'text-left';
  }
}

function getImageWidthClass(width?: ImageWidthOption): string {
  switch (width) {
    case 'small':
      return 'w-full sm:w-1/2';
    case 'medium':
      return 'w-full sm:w-3/4';
    case 'large':
      return 'w-full sm:w-11/12';
    default:
      return 'w-full';
  }
}

function getImageAlignClass(align?: ImageAlignOption): string {
  switch (align) {
    case 'left':
      return 'mr-auto';
    case 'right':
      return 'ml-auto';
    default:
      return 'mx-auto';
  }
}

function getImageSpacingClass(spacing?: ImageSpacingOption): string {
  switch (spacing) {
    case 'compact':
      return 'my-4';
    case 'spacious':
      return 'my-10';
    default:
      return 'my-7';
  }
}

const ArticleFigure: React.FC<{
  block: Extract<ArticleBlock, { type: 'image' }>;
}> = ({ block }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!block.url) return null;

  const widthCls = getImageWidthClass(block.width);
  const alignCls = getImageAlignClass(block.align);
  const spacingCls = getImageSpacingClass(block.spacing);

  return (
    <figure className={`${spacingCls} ${widthCls} ${alignCls} max-w-full`}>
      <div className="rounded-xl overflow-hidden border border-[#E2DDD3] bg-[#F8F6F1]">
        {imgFailed ? (
          <div className="aspect-[16/9] flex flex-col items-center justify-center p-6 text-center text-[#4B5565]">
            <ImageIcon className="w-7 h-7 text-[#6B7280] mb-2" aria-hidden="true" />
            <span className="text-xs font-medium">Gambar tidak dapat dimuat</span>
            {block.caption && <span className="text-[11px] text-[#6B7280] mt-1">{block.caption}</span>}
          </div>
        ) : (
          <img
            src={block.url}
            alt={block.alt || block.caption || 'Dokumentasi berita MA Az Zahrah'}
            onError={() => setImgFailed(true)}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[540px] object-cover block"
          />
        )}
      </div>
      {block.caption && (
        <figcaption
          className={`mt-2.5 text-xs text-[#6B7280] leading-relaxed ${
            block.align === 'center' ? 'text-center' : block.align === 'right' ? 'text-right' : 'text-left'
          }`}
        >
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
};

/**
 * Renders structured ArticleBlocks (or falls back to parsing legacy string content)
 * using consistent responsive editorial typography.
 */
export const ArticleBlocksRenderer: React.FC<{
  blocks?: ArticleBlock[];
  fallbackContent?: string;
}> = ({ blocks, fallbackContent }) => {
  const resolvedBlocks =
    Array.isArray(blocks) && blocks.length > 0
      ? blocks
      : parseLegacyContentToBlocks(fallbackContent);

  return (
    <div className="space-y-5 text-[#4B5565] max-w-full overflow-x-hidden break-words">
      {resolvedBlocks.map((block) => {
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2
                key={block.id}
                className={`font-editorial font-bold text-[#141923] pt-4 pb-1 leading-snug tracking-tight ${getTextAlignClass(
                  block.align
                )}`}
                style={{ fontSize: 'clamp(1.3rem, 2.2vw, 1.7rem)' }}
              >
                <FormattedInlineText text={block.text} />
              </h2>
            );
          }
          return (
            <h3
              key={block.id}
              className={`font-editorial font-bold text-[#141923] pt-2 leading-snug ${getTextAlignClass(
                block.align
              )}`}
              style={{ fontSize: 'clamp(1.1rem, 1.8vw, 1.35rem)' }}
            >
              <FormattedInlineText text={block.text} />
            </h3>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={block.id}
              className="my-7 py-5 px-6 rounded-xl bg-[#F8F6F1] border border-[#E2DDD3] border-l-4 border-l-[#B68D40] text-[#141923] space-y-2"
            >
              <p
                className="font-editorial italic leading-relaxed text-[#141923]"
                style={{ fontSize: 'clamp(1.05rem, 1.6vw, 1.25rem)' }}
              >
                &ldquo;<FormattedInlineText text={block.text} />&rdquo;
              </p>
              {block.citation && (
                <footer className="text-xs font-medium text-[#6B7280]">
                  — {block.citation}
                </footer>
              )}
            </blockquote>
          );
        }

        if (block.type === 'list') {
          const items = (block.items || []).filter((i) => i.trim().length > 0);
          if (items.length === 0) return null;
          if (block.style === 'ordered') {
            return (
              <ol
                key={block.id}
                className="list-decimal pl-6 space-y-2 leading-[1.75] text-[#4B5565]"
                style={{ fontSize: 'clamp(0.975rem, 1.1vw, 1.075rem)' }}
              >
                {items.map((item, idx) => (
                  <li key={idx} className="pl-1">
                    <FormattedInlineText text={item} />
                  </li>
                ))}
              </ol>
            );
          }
          return (
            <ul
              key={block.id}
              className="list-disc pl-6 space-y-2 leading-[1.75] text-[#4B5565]"
              style={{ fontSize: 'clamp(0.975rem, 1.1vw, 1.075rem)' }}
            >
              {items.map((item, idx) => (
                <li key={idx} className="pl-1">
                  <FormattedInlineText text={item} />
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'image') {
          return <ArticleFigure key={block.id} block={block} />;
        }

        // Paragraph
        if (!block.text?.trim()) return null;
        return (
          <p
            key={block.id}
            className={`leading-[1.8] text-[#4B5565] ${getTextAlignClass(block.align)}`}
            style={{ fontSize: 'clamp(0.975rem, 1.1vw, 1.075rem)' }}
          >
            <FormattedInlineText text={block.text} />
          </p>
        );
      })}
    </div>
  );
};
