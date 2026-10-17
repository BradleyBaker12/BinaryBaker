import { forwardRef, useImperativeHandle, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

function ToolBtn({ active, title, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={`flex h-7 min-w-[28px] items-center justify-center rounded px-1.5 text-xs font-medium transition ${
        active
          ? "bg-blue/20 text-blue"
          : "text-cream/50 hover:bg-cream/[0.07] hover:text-cream"
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <div className="mx-1 h-4 w-px bg-cream/[0.09]" />;

const RichEditor = forwardRef(function RichEditor({ initialContent = "", onImageUpload }, ref) {
  const fileInputRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({
        placeholder: "Write your article here. Use the toolbar above to format headings, lists, images…",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "rich-editor-content min-h-[240px] px-5 py-4 text-[0.95rem] leading-relaxed focus:outline-none",
      },
    },
  });

  useImperativeHandle(
    ref,
    () => ({
      getHTML: () => editor?.getHTML() ?? "",
      isEmpty: () => !editor || editor.isEmpty,
    }),
    [editor]
  );

  if (!editor) return null;

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !onImageUpload) return;
    e.target.value = "";
    const url = await onImageUpload(file);
    if (url) editor.chain().focus().setImage({ src: url, alt: file.name }).run();
  };

  const handleLink = () => {
    const prev = editor.getAttributes("link").href ?? "";
    const url = window.prompt("URL (leave blank to remove):", prev || "https://");
    if (url === null) return;
    if (!url.trim()) { editor.chain().focus().unsetLink().run(); return; }
    editor.chain().focus().setLink({ href: url.trim() }).run();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-cream/[0.12] bg-[#0a0f1e] transition-colors focus-within:border-blue/30">
      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-cream/[0.08] bg-[#080c18] px-2 py-1.5">
        <ToolBtn
          title="Bold (Ctrl+B)"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </ToolBtn>
        <ToolBtn
          title="Italic (Ctrl+I)"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </ToolBtn>
        <ToolBtn
          title="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <s>S</s>
        </ToolBtn>
        <Sep />
        <ToolBtn
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </ToolBtn>
        <ToolBtn
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </ToolBtn>
        <Sep />
        <ToolBtn
          title="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
            <circle cx="2.5" cy="4" r="1.5" /><rect x="6" y="3" width="8" height="2" rx="1" />
            <circle cx="2.5" cy="8" r="1.5" /><rect x="6" y="7" width="8" height="2" rx="1" />
            <circle cx="2.5" cy="12" r="1.5" /><rect x="6" y="11" width="8" height="2" rx="1" />
          </svg>
        </ToolBtn>
        <ToolBtn
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M7 4h7M7 8h7M7 12h7M2 3v4M2 3c1 0 1.5.5 1 1S2 5 2 7M2 11c0-.5.5-1 1-1s1 .5 1 1-.5 1-1 1-.5.5 0 1h2" />
          </svg>
        </ToolBtn>
        <Sep />
        <ToolBtn
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
            <path d="M1.5 3h4.5v5.5H3.5L2.5 11H1.5V3zm7 0H13v5.5h-2.5l-1 2.5h-1V3z" opacity="0.85" />
          </svg>
        </ToolBtn>
        <ToolBtn
          title="Inline code"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 4L1 8l4 4M11 4l4 4-4 4" />
          </svg>
        </ToolBtn>
        <Sep />
        <ToolBtn title="Link" active={editor.isActive("link")} onClick={handleLink}>
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6 10a3 3 0 004.5 0l2-2A3 3 0 008 3.5L7 4.5" />
            <path d="M10 6a3 3 0 00-4.5 0l-2 2A3 3 0 006 12.5L7 11.5" />
          </svg>
        </ToolBtn>
        <ToolBtn title="Insert image" onClick={() => fileInputRef.current?.click()}>
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="2" width="14" height="12" rx="2" />
            <circle cx="5.5" cy="6.5" r="1.5" />
            <path d="M1 12l4-4 3 3 2-2 5 3.5" />
          </svg>
        </ToolBtn>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageFile}
        />
        <Sep />
        <ToolBtn title="Undo" onClick={() => editor.chain().focus().undo().run()}>
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 7H9a4 4 0 010 8H6" /><path d="M5.5 5L3.5 7l2 2" />
          </svg>
        </ToolBtn>
        <ToolBtn title="Redo" onClick={() => editor.chain().focus().redo().run()}>
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.5 7H7a4 4 0 000 8h3" /><path d="M10.5 5l2 2-2 2" />
          </svg>
        </ToolBtn>
      </div>

      {/* ── Editable area ── */}
      <EditorContent editor={editor} />
    </div>
  );
});

export default RichEditor;
