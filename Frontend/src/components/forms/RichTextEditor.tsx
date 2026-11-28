import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import {
  Bold,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react';
import { cn, countWordsFromText } from '@/utils/format';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string, plainText: string, wordCount: number) => void;
  placeholder?: string;
  minWords?: number;
  readOnly?: boolean;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write your IELTS response clearly and organize paragraphs logically...',
  minWords = 250,
  readOnly = false,
  className,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight,
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value,
    editable: !readOnly,
    onUpdate: ({ editor: instance }) => {
      const html = instance.getHTML();
      const plainText = instance.getText();
      onChange(html, plainText, countWordsFromText(plainText));
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  const plainText = editor?.getText() ?? '';
  const words = countWordsFromText(plainText);
  const meetsTarget = words >= minWords;

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs',
        className
      )}
    >
      {!readOnly && editor && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1">
            {[
              {
                label: 'Bold',
                icon: Bold,
                active: editor.isActive('bold'),
                action: () => editor.chain().focus().toggleBold().run(),
              },
              {
                label: 'Italic',
                icon: Italic,
                active: editor.isActive('italic'),
                action: () => editor.chain().focus().toggleItalic().run(),
              },
              {
                label: 'Underline',
                icon: UnderlineIcon,
                active: editor.isActive('underline'),
                action: () => editor.chain().focus().toggleUnderline().run(),
              },
              {
                label: 'Highlight',
                icon: Highlighter,
                active: editor.isActive('highlight'),
                action: () => editor.chain().focus().toggleHighlight().run(),
              },
              {
                label: 'Bullet List',
                icon: List,
                active: editor.isActive('bulletList'),
                action: () => editor.chain().focus().toggleBulletList().run(),
              },
              {
                label: 'Ordered List',
                icon: ListOrdered,
                active: editor.isActive('orderedList'),
                action: () => editor.chain().focus().toggleOrderedList().run(),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  aria-label={item.label}
                  title={item.label}
                  className={cn(
                    'p-1.5 rounded-md transition-colors',
                    item.active
                      ? 'bg-brand-100 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
            <span className="h-4 w-px bg-slate-300 mx-1" />
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              aria-label="Undo"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-200/70 disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              aria-label="Redo"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-200/70 disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span
              className={cn(
                'px-2 py-0.5 rounded-full font-semibold',
                meetsTarget
                  ? 'bg-mint-100 text-mint-700'
                  : 'bg-amber-100 text-amber-800'
              )}
            >
              {words} / {minWords}+ words
            </span>
          </div>
        </div>
      )}

      <div className="p-4 prose prose-slate max-w-none text-sm leading-relaxed">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
