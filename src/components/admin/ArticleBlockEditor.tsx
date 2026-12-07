import React, { useState, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Eye,
  Edit3,
  RefreshCw,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ArticleBlock,
  ImageAlignOption,
  ImageSpacingOption,
  ImageWidthOption,
  TextAlign,
} from '../../types';
import {
  ArticleBlocksRenderer,
  createBlockId,
  sanitizeSafeUrl,
} from '../../utils/articleBlocks';
import { deleteStorageMedia, uploadImageFile } from '../../utils/mediaUploadService';

interface ArticleBlockEditorProps {
  blocks: ArticleBlock[];
  onChange: (nextBlocks: ArticleBlock[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  onError?: (message: string) => void;
  // Preview metadata props
  previewMeta?: {
    title?: string;
    category?: string;
    date?: string;
    author?: string;
    summary?: string;
    featuredImage?: string;
    featuredImageCaption?: string;
  };
}

export const ArticleBlockEditor: React.FC<ArticleBlockEditorProps> = ({
  blocks,
  onChange,
  onUploadingChange,
  onError,
  previewMeta,
}) => {
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [activeBlockId, setActiveBlockId] = useState<string>(blocks[0]?.id || '');
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
  const [isInsertingImage, setIsInsertingImage] = useState(false);
  const [linkPopover, setLinkPopover] = useState<{
    blockId: string;
    label: string;
    url: string;
    error?: string;
  } | null>(null);

  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const insertImageInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetBlockIdRef = useRef<string | null>(null);
  const insertAfterBlockIdRef = useRef<string | null>(null);

  const safeBlocks: ArticleBlock[] =
    blocks.length > 0
      ? blocks
      : [{ id: createBlockId('p'), type: 'paragraph', text: '', align: 'left' }];

  const updateBlock = (id: string, updater: (b: ArticleBlock) => ArticleBlock) => {
    const next = safeBlocks.map((b) => (b.id === id ? updater(b) : b));
    onChange(next);
  };

  const insertBlockAfter = (afterId: string | null, newBlock: ArticleBlock) => {
    const idx = afterId ? safeBlocks.findIndex((b) => b.id === afterId) : -1;
    const next = [...safeBlocks];
    if (idx >= 0) {
      next.splice(idx + 1, 0, newBlock);
    } else {
      next.push(newBlock);
    }
    onChange(next);
    setActiveBlockId(newBlock.id);
    setTimeout(() => {
      textareaRefs.current[newBlock.id]?.focus();
    }, 30);
  };

  const moveBlock = (id: string, direction: -1 | 1) => {
    const idx = safeBlocks.findIndex((b) => b.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= safeBlocks.length) return;
    const next = [...safeBlocks];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
  };

  const removeBlock = (id: string) => {
    const target = safeBlocks.find((b) => b.id === id);
    if (target?.type === 'image' && target.storagePath) {
      deleteStorageMedia(target.storagePath);
    }
    const filtered = safeBlocks.filter((b) => b.id !== id);
    const next =
      filtered.length > 0
        ? filtered
        : [{ id: createBlockId('p'), type: 'paragraph' as const, text: '', align: 'left' as const }];
    onChange(next);
    if (activeBlockId === id) {
      setActiveBlockId(next[0].id);
    }
  };

  const applyInlineWrap = (
    blockId: string,
    prefix: string,
    suffix: string,
    placeholder = 'teks'
  ) => {
    const block = safeBlocks.find((b) => b.id === blockId);
    if (!block || (block.type !== 'paragraph' && block.type !== 'heading' && block.type !== 'quote')) {
      return;
    }

    const el = textareaRefs.current[blockId];
    const currentText = block.text || '';
    const start = el ? el.selectionStart : currentText.length;
    const end = el ? el.selectionEnd : currentText.length;
    const selected = currentText.slice(start, end);
    const inner = selected || placeholder;
    const nextText =
      currentText.slice(0, start) + prefix + inner + suffix + currentText.slice(end);

    updateBlock(blockId, (b) => ({ ...b, text: nextText } as ArticleBlock));

    setTimeout(() => {
      const targetEl = textareaRefs.current[blockId];
      if (targetEl) {
        targetEl.focus();
        const selStart = start + prefix.length;
        const selEnd = selStart + inner.length;
        targetEl.setSelectionRange(selStart, selEnd);
      }
    }, 20);
  };

  const handleOpenLinkModal = (blockId: string) => {
    const el = textareaRefs.current[blockId];
    const block = safeBlocks.find((b) => b.id === blockId);
    let selectedLabel = '';
    if (el && block && 'text' in block) {
      selectedLabel = (block.text || '').slice(el.selectionStart, el.selectionEnd);
    }
    setLinkPopover({
      blockId,
      label: selectedLabel || '',
      url: 'https://',
    });
  };

  const handleConfirmLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkPopover) return;
    const safeHref = sanitizeSafeUrl(linkPopover.url);
    if (!safeHref) {
      setLinkPopover({ ...linkPopover, error: 'Tautan tidak valid. Gunakan format https://...' });
      return;
    }
    const label = linkPopover.label.trim() || safeHref;
    const markdownLink = `[${label}](${safeHref})`;

    const block = safeBlocks.find((b) => b.id === linkPopover.blockId);
    if (block && (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote')) {
      const el = textareaRefs.current[block.id];
      const current = block.text || '';
      const start = el ? el.selectionStart : current.length;
      const end = el ? el.selectionEnd : current.length;
      const nextText = current.slice(0, start) + markdownLink + current.slice(end);
      updateBlock(block.id, (b) => ({ ...b, text: nextText } as ArticleBlock));
    }
    setLinkPopover(null);
  };

  const handleInsertImageClick = (afterBlockId?: string) => {
    if (isInsertingImage || uploadingBlockId) return;
    insertAfterBlockIdRef.current = afterBlockId || activeBlockId || safeBlocks[safeBlocks.length - 1]?.id || null;
    insertImageInputRef.current?.click();
  };

  const handleInsertImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isInsertingImage) return;

    setIsInsertingImage(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadImageFile(file, {
        folder: 'inline',
        maxWidth: 1080,
        maxHeight: 900,
        quality: 0.78,
        maxSizeBytes: 140 * 1024,
      });

      const imageBlock: ArticleBlock = {
        id: createBlockId('img'),
        type: 'image',
        url: uploaded.url,
        storagePath: uploaded.storagePath,
        caption: '',
        alt: file.name.replace(/\.[^.]+$/, ''),
        width: 'large',
        align: 'center',
        spacing: 'normal',
      };

      const targetAfterId = insertAfterBlockIdRef.current;
      const idx = targetAfterId ? safeBlocks.findIndex((b) => b.id === targetAfterId) : -1;
      const next = [...safeBlocks];
      const insertAt = idx >= 0 ? idx + 1 : next.length;
      next.splice(insertAt, 0, imageBlock);

      // Automatically ensure a writing paragraph exists after the newly inserted image
      const following = next[insertAt + 1];
      const newParaId = createBlockId('p');
      if (!following || following.type === 'image') {
        next.splice(insertAt + 1, 0, {
          id: newParaId,
          type: 'paragraph',
          text: '',
          align: 'left',
        });
      }

      onChange(next);
      setActiveBlockId(imageBlock.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengunggah gambar ke dalam artikel.';
      onError?.(msg);
    } finally {
      setIsInsertingImage(false);
      onUploadingChange?.(false);
    }
  };

  const handleReplaceImageClick = (blockId: string) => {
    if (uploadingBlockId || isInsertingImage) return;
    replaceTargetBlockIdRef.current = blockId;
    replaceImageInputRef.current?.click();
  };

  const handleReplaceImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const blockId = replaceTargetBlockIdRef.current;
    if (!file || !blockId || uploadingBlockId) return;

    const existingBlock = safeBlocks.find((b) => b.id === blockId);
    const oldStoragePath =
      existingBlock?.type === 'image' ? existingBlock.storagePath : undefined;

    setUploadingBlockId(blockId);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadImageFile(file, {
        folder: 'inline',
        maxWidth: 1080,
        maxHeight: 900,
        quality: 0.78,
        maxSizeBytes: 140 * 1024,
      });

      updateBlock(blockId, (b) => {
        if (b.type !== 'image') return b;
        return {
          ...b,
          url: uploaded.url,
          storagePath: uploaded.storagePath,
          alt: b.alt || file.name.replace(/\.[^.]+$/, ''),
        };
      });

      // Only delete previous storage asset AFTER replacement succeeded cleanly
      if (oldStoragePath && oldStoragePath !== uploaded.storagePath) {
        deleteStorageMedia(oldStoragePath);
      }
    } catch (err) {
      // Old image remains intact if upload fails
      const msg = err instanceof Error ? err.message : 'Gagal mengganti gambar.';
      onError?.(msg);
    } finally {
      setUploadingBlockId(null);
      onUploadingChange?.(false);
    }
  };

  const activeBlock = safeBlocks.find((b) => b.id === activeBlockId) || safeBlocks[0];
  const isTextBlockActive =
    activeBlock &&
    (activeBlock.type === 'paragraph' || activeBlock.type === 'heading' || activeBlock.type === 'quote');

  return (
    <div className="border border-[#E2E5EA] rounded-xl bg-white overflow-hidden">
      {/* Hidden File Inputs */}
      <input
        ref={insertImageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleInsertImageFile}
        className="hidden"
      />
      <input
        ref={replaceImageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleReplaceImageFile}
        className="hidden"
      />

      {/* Top Editor Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[#F8FAFC] border-b border-[#E2E5EA]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditorMode('write')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              editorMode === 'write'
                ? 'bg-[#13294B] text-white'
                : 'bg-white text-[#4B5565] border border-[#E2E5EA] hover:bg-[#F4F5F7]'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Tulis Artikel</span>
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              editorMode === 'preview'
                ? 'bg-[#13294B] text-white'
                : 'bg-white text-[#4B5565] border border-[#E2E5EA] hover:bg-[#F4F5F7]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Artikel</span>
          </button>
        </div>

        <span className="text-[11px] text-[#4B5565]">
          {safeBlocks.length} blok konten · Mendukung gambar di tengah artikel
        </span>
      </div>

      {editorMode === 'write' ? (
        <>
          {/* Sticky Formatting & Block Insertion Toolbar */}
          <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-white border-b border-[#E2E5EA]">
            {/* Inline Formatting */}
            <div className="flex items-center gap-0.5 pr-2 mr-1 border-r border-[#E2E5EA]">
              <button
                type="button"
                disabled={!isTextBlockActive}
                onClick={() => applyInlineWrap(activeBlock.id, '**', '**', 'teks tebal')}
                title="Tebal (Ctrl+B)"
                className="p-1.5 rounded hover:bg-[#F4F5F7] text-[#141923] disabled:opacity-40 cursor-pointer"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!isTextBlockActive}
                onClick={() => applyInlineWrap(activeBlock.id, '*', '*', 'teks miring')}
                title="Miring (Ctrl+I)"
                className="p-1.5 rounded hover:bg-[#F4F5F7] text-[#141923] disabled:opacity-40 cursor-pointer"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!isTextBlockActive}
                onClick={() => applyInlineWrap(activeBlock.id, '__', '__', 'garis bawah')}
                title="Garis Bawah (Ctrl+U)"
                className="p-1.5 rounded hover:bg-[#F4F5F7] text-[#141923] disabled:opacity-40 cursor-pointer"
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!isTextBlockActive}
                onClick={() => handleOpenLinkModal(activeBlock.id)}
                title="Sisipkan Tautan / Hyperlink"
                className="p-1.5 rounded hover:bg-[#F4F5F7] text-[#141923] disabled:opacity-40 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Alignment Controls for active Paragraph/Heading */}
            {(activeBlock?.type === 'paragraph' || activeBlock?.type === 'heading') && (
              <div className="flex items-center gap-0.5 pr-2 mr-1 border-r border-[#E2E5EA]">
                {([
                  { val: 'left', icon: AlignLeft, label: 'Rata Kiri' },
                  { val: 'center', icon: AlignCenter, label: 'Rata Tengah' },
                  { val: 'right', icon: AlignRight, label: 'Rata Kanan' },
                  { val: 'justify', icon: AlignJustify, label: 'Rata Kiri-Kanan' },
                ] as const).map((item) => {
                  const Icon = item.icon;
                  const isActive = (activeBlock.align || 'left') === item.val;
                  return (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() =>
                        updateBlock(activeBlock.id, (b) => ({
                          ...b,
                          align: item.val as TextAlign,
                        } as ArticleBlock))
                      }
                      title={item.label}
                      className={`p-1.5 rounded cursor-pointer ${
                        isActive
                          ? 'bg-[#EBF0F7] text-[#13294B]'
                          : 'text-[#4B5565] hover:bg-[#F4F5F7]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Add Block Buttons (inserted right after active block) */}
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('p'),
                    type: 'paragraph',
                    text: '',
                    align: 'left',
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <Pilcrow className="w-3 h-3" />
                <span>Paragraf</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('h2'),
                    type: 'heading',
                    level: 2,
                    text: '',
                    align: 'left',
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <Heading2 className="w-3 h-3" />
                <span>H2</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('h3'),
                    type: 'heading',
                    level: 3,
                    text: '',
                    align: 'left',
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <Heading3 className="w-3 h-3" />
                <span>H3</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('ul'),
                    type: 'list',
                    style: 'unordered',
                    items: [''],
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <List className="w-3 h-3" />
                <span>Bullet</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('ol'),
                    type: 'list',
                    style: 'ordered',
                    items: [''],
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <ListOrdered className="w-3 h-3" />
                <span>Nomor</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(activeBlockId, {
                    id: createBlockId('q'),
                    type: 'quote',
                    text: '',
                    citation: '',
                  })
                }
                className="px-2 py-1 rounded text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] flex items-center gap-1 cursor-pointer"
              >
                <Quote className="w-3 h-3" />
                <span>Kutipan</span>
              </button>
              <button
                type="button"
                disabled={isInsertingImage || Boolean(uploadingBlockId)}
                onClick={() => handleInsertImageClick(activeBlockId)}
                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] border border-[#D4DFEE] flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                {isInsertingImage ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <ImageIcon className="w-3 h-3" />
                )}
                <span>{isInsertingImage ? 'Mengunggah...' : '+ Tambah Gambar'}</span>
              </button>
            </div>
          </div>

          {/* Link Popover Dialog */}
          {linkPopover && (
            <form
              onSubmit={handleConfirmLink}
              className="m-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E5EA] space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#141923]">Sisipkan Tautan (Hyperlink)</span>
                <button
                  type="button"
                  onClick={() => setLinkPopover(null)}
                  className="text-[#4B5565] hover:text-[#141923] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={linkPopover.label}
                  onChange={(e) => setLinkPopover({ ...linkPopover, label: e.target.value })}
                  placeholder="Teks yang ditampilkan"
                  className="p-2 bg-white border border-[#E2E5EA] rounded-lg text-xs"
                />
                <input
                  type="text"
                  required
                  value={linkPopover.url}
                  onChange={(e) => setLinkPopover({ ...linkPopover, url: e.target.value, error: undefined })}
                  placeholder="https://contoh.sch.id"
                  className="p-2 bg-white border border-[#E2E5EA] rounded-lg text-xs"
                />
              </div>
              {linkPopover.error && (
                <p className="text-[11px] text-red-600 font-medium">{linkPopover.error}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLinkPopover(null)}
                  className="px-3 py-1 rounded-lg border border-[#E2E5EA] bg-white text-[#4B5565] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded-lg bg-[#13294B] text-white font-semibold cursor-pointer"
                >
                  Terapkan Tautan
                </button>
              </div>
            </form>
          )}

          {/* Block Stack */}
          <div className="p-3 space-y-3 bg-[#F8FAFC]/60 max-h-[640px] overflow-y-auto">
            {safeBlocks.map((block, index) => {
              const isActive = block.id === activeBlockId;
              return (
                <div
                  key={block.id}
                  onClick={() => setActiveBlockId(block.id)}
                  className={`rounded-xl border bg-white p-3 transition-colors space-y-2 ${
                    isActive ? 'border-[#13294B] ring-1 ring-[#13294B]/20' : 'border-[#E2E5EA]'
                  }`}
                >
                  {/* Block Header Controls */}
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B5565]">
                    <span className="font-semibold uppercase tracking-wider text-[#141923]">
                      {block.type === 'paragraph' && 'Paragraf'}
                      {block.type === 'heading' && (block.level === 2 ? 'Subjudul (H2)' : 'Subjudul (H3)')}
                      {block.type === 'quote' && 'Kutipan'}
                      {block.type === 'list' && (block.style === 'ordered' ? 'Daftar Bernomor' : 'Daftar Bullet')}
                      {block.type === 'image' && 'Gambar Artikel'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isInsertingImage || Boolean(uploadingBlockId)}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInsertImageClick(block.id);
                        }}
                        title="Sisipkan gambar tepat setelah blok ini"
                        className="px-1.5 py-0.5 rounded hover:bg-[#EBF0F7] text-[#13294B] font-medium flex items-center gap-0.5 cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span className="hidden sm:inline">+ Gambar</span>
                      </button>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(block.id, -1);
                        }}
                        title="Pindah ke atas"
                        className="p-1 rounded hover:bg-[#F4F5F7] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === safeBlocks.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(block.id, 1);
                        }}
                        title="Pindah ke bawah"
                        className="p-1 rounded hover:bg-[#F4F5F7] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBlock(block.id);
                        }}
                        title="Hapus blok ini"
                        className="p-1 rounded hover:bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Block Body by Type */}
                  {block.type === 'paragraph' && (
                    <textarea
                      ref={(el) => {
                        textareaRefs.current[block.id] = el;
                      }}
                      rows={3}
                      value={block.text}
                      onFocus={() => setActiveBlockId(block.id)}
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
                          e.preventDefault();
                          applyInlineWrap(block.id, '**', '**', 'teks tebal');
                        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
                          e.preventDefault();
                          applyInlineWrap(block.id, '*', '*', 'teks miring');
                        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
                          e.preventDefault();
                          applyInlineWrap(block.id, '__', '__', 'garis bawah');
                        }
                      }}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({ ...b, text: e.target.value } as ArticleBlock))
                      }
                      placeholder="Tulis isi paragraf di sini... (Gunakan toolbar di atas untuk Tebal, Miring, Garis Bawah, Tautan, atau sisipkan Gambar)"
                      className={`w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs sm:text-sm text-[#141923] leading-relaxed focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#13294B] ${
                        block.align === 'center'
                          ? 'text-center'
                          : block.align === 'right'
                          ? 'text-right'
                          : block.align === 'justify'
                          ? 'text-justify'
                          : 'text-left'
                      }`}
                    />
                  )}

                  {block.type === 'heading' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) => ({ ...b, level: 2 } as ArticleBlock))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            block.level === 2 ? 'bg-[#13294B] text-white' : 'bg-[#F4F5F7] text-[#4B5565]'
                          }`}
                        >
                          H2 Besar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) => ({ ...b, level: 3 } as ArticleBlock))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            block.level === 3 ? 'bg-[#13294B] text-white' : 'bg-[#F4F5F7] text-[#4B5565]'
                          }`}
                        >
                          H3 Sedang
                        </button>
                      </div>
                      <textarea
                        ref={(el) => {
                          textareaRefs.current[block.id] = el;
                        }}
                        rows={1}
                        value={block.text}
                        onFocus={() => setActiveBlockId(block.id)}
                        onChange={(e) =>
                          updateBlock(block.id, (b) => ({ ...b, text: e.target.value } as ArticleBlock))
                        }
                        placeholder="Tuliskan subjudul bagian artikel..."
                        className={`w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-editorial font-bold text-[#141923] focus:outline-none focus:bg-white ${
                          block.level === 2 ? 'text-base' : 'text-sm'
                        }`}
                      />
                    </div>
                  )}

                  {block.type === 'quote' && (
                    <div className="space-y-2 pl-3 border-l-2 border-[#B68D40]">
                      <textarea
                        ref={(el) => {
                          textareaRefs.current[block.id] = el;
                        }}
                        rows={2}
                        value={block.text}
                        onFocus={() => setActiveBlockId(block.id)}
                        onChange={(e) =>
                          updateBlock(block.id, (b) => ({ ...b, text: e.target.value } as ArticleBlock))
                        }
                        placeholder="Tulis kalimat kutipan atau pernyataan narasumber..."
                        className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs sm:text-sm italic text-[#141923] focus:outline-none focus:bg-white"
                      />
                      <input
                        type="text"
                        value={block.citation || ''}
                        onChange={(e) =>
                          updateBlock(block.id, (b) => ({ ...b, citation: e.target.value } as ArticleBlock))
                        }
                        placeholder="Sumber / Nama Narasumber (opsional)"
                        className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#4B5565] focus:outline-none focus:bg-white"
                      />
                    </div>
                  )}

                  {block.type === 'list' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) => ({ ...b, style: 'unordered' } as ArticleBlock))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                            block.style === 'unordered' ? 'bg-[#13294B] text-white' : 'bg-[#F4F5F7] text-[#4B5565]'
                          }`}
                        >
                          Bullet List
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) => ({ ...b, style: 'ordered' } as ArticleBlock))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                            block.style === 'ordered' ? 'bg-[#13294B] text-white' : 'bg-[#F4F5F7] text-[#4B5565]'
                          }`}
                        >
                          Daftar Bernomor
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {block.items.map((itemText, itemIdx) => (
                          <div key={itemIdx} className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-[#4B5565] w-5 text-right shrink-0">
                              {block.style === 'ordered' ? `${itemIdx + 1}.` : '•'}
                            </span>
                            <input
                              type="text"
                              value={itemText}
                              onChange={(e) => {
                                const updatedItems = [...block.items];
                                updatedItems[itemIdx] = e.target.value;
                                updateBlock(block.id, (b) => ({
                                  ...b,
                                  items: updatedItems,
                                } as ArticleBlock));
                              }}
                              placeholder={`Butir ke-${itemIdx + 1}...`}
                              className="flex-1 p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#141923] focus:outline-none focus:bg-white"
                            />
                            <button
                              type="button"
                              disabled={block.items.length <= 1}
                              onClick={() => {
                                const updatedItems = block.items.filter((_, idx) => idx !== itemIdx);
                                updateBlock(block.id, (b) => ({
                                  ...b,
                                  items: updatedItems.length > 0 ? updatedItems : [''],
                                } as ArticleBlock));
                              }}
                              className="p-1 text-[#4B5565] hover:text-red-600 disabled:opacity-30 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) =>
                              b.type === 'list' ? { ...b, items: [...b.items, ''] } : b
                            )
                          }
                          className="text-[11px] font-semibold text-[#13294B] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tambah Butir Daftar</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {block.type === 'image' && (
                    <div className="space-y-3">
                      <div className="relative rounded-lg overflow-hidden border border-[#E2E5EA] bg-[#F4F5F7]">
                        <img
                          src={block.url}
                          alt={block.alt || block.caption || 'Preview gambar artikel'}
                          className="w-full max-h-64 object-contain bg-[#F8FAFC] mx-auto"
                        />
                        {uploadingBlockId === block.id && (
                          <div className="absolute inset-0 bg-[#141923]/70 text-white flex flex-col items-center justify-center gap-1.5 text-xs">
                            <RefreshCw className="w-5 h-5 animate-spin text-[#E0BE74]" />
                            <span>Mengunggah pengganti gambar...</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={Boolean(uploadingBlockId) || isInsertingImage}
                          onClick={() => handleReplaceImageClick(block.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E2E5EA] bg-[#F8FAFC] hover:bg-[#F4F5F7] text-xs font-medium text-[#141923] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <UploadCloud className="w-3.5 h-3.5 text-[#13294B]" />
                          <span>Ganti Gambar</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <label className="flex items-center gap-1 text-[#4B5565]">
                            <span>Ukuran:</span>
                            <select
                              value={block.width || 'large'}
                              onChange={(e) =>
                                updateBlock(block.id, (b) => ({
                                  ...b,
                                  width: e.target.value as ImageWidthOption,
                                } as ArticleBlock))
                              }
                              className="p-1 bg-[#F8FAFC] border border-[#E2E5EA] rounded text-[11px]"
                            >
                              <option value="small">Kecil (50%)</option>
                              <option value="medium">Sedang (75%)</option>
                              <option value="large">Besar (90%)</option>
                              <option value="full">Penuh (100%)</option>
                            </select>
                          </label>

                          <label className="flex items-center gap-1 text-[#4B5565]">
                            <span>Posisi:</span>
                            <select
                              value={block.align || 'center'}
                              onChange={(e) =>
                                updateBlock(block.id, (b) => ({
                                  ...b,
                                  align: e.target.value as ImageAlignOption,
                                } as ArticleBlock))
                              }
                              className="p-1 bg-[#F8FAFC] border border-[#E2E5EA] rounded text-[11px]"
                            >
                              <option value="left">Rata Kiri</option>
                              <option value="center">Rata Tengah</option>
                              <option value="right">Rata Kanan</option>
                            </select>
                          </label>

                          <label className="flex items-center gap-1 text-[#4B5565]">
                            <span>Jarak:</span>
                            <select
                              value={block.spacing || 'normal'}
                              onChange={(e) =>
                                updateBlock(block.id, (b) => ({
                                  ...b,
                                  spacing: e.target.value as ImageSpacingOption,
                                } as ArticleBlock))
                              }
                              className="p-1 bg-[#F8FAFC] border border-[#E2E5EA] rounded text-[11px]"
                            >
                              <option value="compact">Rapat</option>
                              <option value="normal">Normal</option>
                              <option value="spacious">Lega</option>
                            </select>
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={block.caption || ''}
                          onChange={(e) =>
                            updateBlock(block.id, (b) => ({
                              ...b,
                              caption: e.target.value,
                            } as ArticleBlock))
                          }
                          placeholder="Keterangan / Caption foto (tampil di bawah foto)"
                          className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#141923] focus:outline-none focus:bg-white"
                        />
                        <input
                          type="text"
                          value={block.alt || ''}
                          onChange={(e) =>
                            updateBlock(block.id, (b) => ({
                              ...b,
                              alt: e.target.value,
                            } as ArticleBlock))
                          }
                          placeholder="Deskripsi alternatif foto (aksesibilitas)"
                          className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#141923] focus:outline-none focus:bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Quick Bottom Action Row */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  insertBlockAfter(safeBlocks[safeBlocks.length - 1]?.id || null, {
                    id: createBlockId('p'),
                    type: 'paragraph',
                    text: '',
                    align: 'left',
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-[#E2E5EA] bg-white hover:bg-[#F4F5F7] text-xs font-medium text-[#141923] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Paragraf</span>
              </button>
              <button
                type="button"
                disabled={isInsertingImage || Boolean(uploadingBlockId)}
                onClick={() => handleInsertImageClick(safeBlocks[safeBlocks.length - 1]?.id)}
                className="px-3 py-1.5 rounded-lg border border-[#D4DFEE] bg-[#EBF0F7] hover:bg-[#DCE4F0] text-xs font-semibold text-[#13294B] flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Sisipkan Foto di Akhir</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Embedded Live Article Preview */
        <div className="p-5 sm:p-8 bg-white max-h-[680px] overflow-y-auto">
          <div className="max-w-[68ch] mx-auto space-y-6">
            {previewMeta && (
              <header className="space-y-3 border-b border-[#E2E5EA] pb-5">
                <div className="text-xs font-semibold text-[#8C6723]">
                  {previewMeta.category || 'Berita'} · {previewMeta.date || 'Hari ini'}
                </div>
                <h2
                  className="font-editorial font-bold text-[#141923] leading-tight"
                  style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)' }}
                >
                  {previewMeta.title || 'Judul Berita Belum Diisi'}
                </h2>
                {previewMeta.summary && (
                  <p className="font-editorial text-base text-[#4B5565] italic border-l-4 border-[#B68D40] pl-4 py-1 leading-relaxed">
                    {previewMeta.summary}
                  </p>
                )}
              </header>
            )}

            {previewMeta?.featuredImage && (
              <figure className="space-y-2">
                <div className="rounded-xl overflow-hidden border border-[#E2E5EA] bg-[#F4F5F7] aspect-[16/9]">
                  <img
                    src={previewMeta.featuredImage}
                    alt={previewMeta.title || 'Sampul Berita'}
                    className="w-full h-full object-cover"
                  />
                </div>
                {previewMeta.featuredImageCaption && (
                  <figcaption className="text-xs text-[#4B5565]">
                    {previewMeta.featuredImageCaption}
                  </figcaption>
                )}
              </figure>
            )}

            <ArticleBlocksRenderer blocks={safeBlocks} />
          </div>
        </div>
      )}
    </div>
  );
};
