import "../tiptapStyles.css";

import TextAlign from "@tiptap/extension-text-align";
import { TextStyleKit, Color } from "@tiptap/extension-text-style";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import React, { useEffect } from "react";
import { Button } from "../ui/button";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  GripVertical,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  TextWrap,
  Underline,
  Undo,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import ColorPicker from "./ColorPicker";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

/** Treat TipTap empty doc HTML as equivalent to blank — avoids setContent fighting the editor. */
function isEffectivelyEmptyHtml(html: string): boolean {
  const text = html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u200c/g, "")
    .trim();
  return text.length === 0;
}

function shouldSkipContentSync(next: string, currentHtml: string): boolean {
  if (next === currentHtml) return true;
  if (isEffectivelyEmptyHtml(next) && isEffectivelyEmptyHtml(currentHtml))
    return true;
  return false;
}

const extensions = [
  TextStyleKit,
  StarterKit.configure({
    heading: { levels: [2, 3] },
  }),
  Color,
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
];

function MenuBar({ editor }: { editor: Editor }) {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      return {
        isBold: ctx.editor.isActive("bold") ?? false,
        canBold: ctx.editor.can().chain().toggleBold().run() ?? false,
        isItalic: ctx.editor.isActive("italic") ?? false,
        canItalic: ctx.editor.can().chain().toggleItalic().run() ?? false,
        isUnderline: ctx.editor.isActive("underline") ?? false,
        canUnderline: ctx.editor.can().chain().toggleUnderline().run() ?? false,
        isHeading2: ctx.editor.isActive("heading", { level: 2 }) ?? false,
        isBulletList: ctx.editor.isActive("bulletList") ?? false,
        isOrderedList: ctx.editor.isActive("orderedList") ?? false,
        isLink: ctx.editor.isActive("link") ?? false,
        textAlign: (["left", "center", "right"] as const).find((a) =>
          ctx.editor.isActive({ textAlign: a }),
        ),
        canUndo: ctx.editor.can().chain().undo().run() ?? false,
      };
    },
  });

  const setLinkHref = () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL", previousUrl ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 rounded-md border border-gray-200 bg-white p-0 shadow-sm dark:border-white/20 dark:bg-neutral-900"
        >
          <GripVertical className="size-4" color="#1d2939" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-12 z-999999 max-h-[70vh] overflow-y-auto">
        <DropdownMenuItem
          className="p-0 m-0"
          style={{
            backgroundColor:
              editor?.getAttributes("textStyle").color || "#000000",
          }}
          onSelect={(e) => e.preventDefault()}
        >
          <ColorPicker
            color={editor?.getAttributes("textStyle").color || "#000000"}
            setColor={(value) => editor.chain().focus().setColor(value).run()}
            className="z-9999999 space-y-2 w-auto "
          >
            <Button
              className={`w-10 h-10 bg-gray-100  border-0 rounded-sm`}
              style={{
                backgroundColor:
                  editor?.getAttributes("textStyle").color || "#000000",
              }}
              variant={"outline"}
            />
          </ColorPicker>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0 `}
            style={{
              backgroundColor: editorState.isHeading2 ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
            title="Heading"
          >
            <Heading2 className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={!editorState.canBold}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0 `}
            style={{
              backgroundColor: editorState.isBold ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
          >
            <Bold className="w-3 h-3 " color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={!editorState.canItalic}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
            style={{
              backgroundColor: editorState.isItalic ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
          >
            <Italic className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            disabled={!editorState.canUnderline}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
            style={{
              backgroundColor: editorState.isUnderline ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
          >
            <Underline className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
            style={{
              backgroundColor: editorState.isBulletList ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
          >
            <List className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
            style={{
              backgroundColor: editorState.isOrderedList ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
          >
            <ListOrdered className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0 flex flex-wrap gap-1">
          <Button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            className="bg-gray-white border-gray-100 text-gray-800 m-0 p-0"
            style={{
              backgroundColor:
                editorState.textAlign === "left" || !editorState.textAlign
                  ? "#f2f4f7"
                  : "white",
            }}
            size={"icon"}
            variant={"outline"}
            title="Align left"
          >
            <AlignLeft className="w-3 h-3" color="#1d2939" />
          </Button>
          <Button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            className="bg-gray-white border-gray-100 text-gray-800 m-0 p-0"
            style={{
              backgroundColor:
                editorState.textAlign === "center" ? "#f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
            title="Align center"
          >
            <AlignCenter className="w-3 h-3" color="#1d2939" />
          </Button>
          <Button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            className="bg-gray-white border-gray-100 text-gray-800 m-0 p-0"
            style={{
              backgroundColor:
                editorState.textAlign === "right" ? "#f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
            title="Align right"
          >
            <AlignRight className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Button
            type="button"
            onClick={() => setLinkHref()}
            className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
            style={{
              backgroundColor: editorState.isLink ? " #f2f4f7" : "white",
            }}
            size={"icon"}
            variant={"outline"}
            title="Link"
          >
            <LinkIcon className="w-3 h-3" color="#1d2939" />
          </Button>
        </DropdownMenuItem>

        <DropdownMenuItem className="p-0 m-0">
          <Tooltip>
            <TooltipTrigger>
              <Button
                type="button"
                onClick={() => editor.chain().focus().setHardBreak().run()}
                className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
                size={"icon"}
                variant={"outline"}
              >
                <TextWrap className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="z-999999 ">سطر جديد</TooltipContent>
          </Tooltip>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0 m-0">
          <Tooltip>
            <TooltipTrigger>
              <Button
                type="button"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editorState.canUndo}
                className={` bg-gray-white border-gray-100 text-gray-800 m-0 p-0`}
                size={"icon"}
                variant={"outline"}
              >
                <Undo className="w-3 h-3" color="#1d2939" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="z-999999 ">تراجع</TooltipContent>
          </Tooltip>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface TextEditorProp {
  content: string;
  setContent: React.Dispatch<React.SetStateAction<string>>;
  className?: string;
  dir?: string;
}

export default function TextEditor({
  content,
  setContent,
  className = "",
  dir = "ltr",
}: TextEditorProp) {
  const editor = useEditor({
    extensions,
    content: content || "",
    editorProps: {
      attributes: {
        dir,
        class:
          "tiptap focus:outline-none min-h-[88px] px-3 py-3 sm:px-4 sm:py-3.5",
      },
    },
    onUpdate: ({ editor: ed }) => {
      setContent(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const next = content ?? "";
    const cur = editor.getHTML();
    if (shouldSkipContentSync(next, cur)) return;
    editor.commands.setContent(next, { emitUpdate: false });
  }, [content, editor]);

  if (!editor) {
    return (
      <div
        className={`flex w-full items-start gap-2 ${className}`}
      >
        <div className="h-9 w-9 shrink-0 rounded-md border border-gray-200 bg-gray-50 dark:border-white/20 dark:bg-neutral-900" />
        <div className="min-h-[120px] min-w-0 flex-1 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20" />
      </div>
    );
  }

  return (
    <div
      dir={dir}
      className={`flex w-full items-start gap-2 ${className}`}
    >
      {/* Formatting trigger: outside the bordered editor so it never shares the “input” chrome */}
      <div className="shrink-0 pt-0.5">
        <MenuBar editor={editor} />
      </div>
      <div className="min-w-0 flex-1 rounded-md bg-gray-100 px-4 py-2 dark:bg-black/30 border border-white/20 focus-within:ring-1 focus-within:ring-apache/50 overflow-hidden">
        <EditorContent
          editor={editor}
          className="tiptap-editor-root min-w-0 w-full min-h-[120px]"
        />
      </div>
    </div>
  );
}
