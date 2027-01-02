import { useContext, useEffect, useState } from "react";
import { commands, EditorContext, type ICommand, type TextState } from "@uiw/react-md-editor";
import { minFontSize, maxFontSize } from "@shared/shared/utils/postMarkdown";

const presets = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64];

function selectedSize({ text, selection, selectedText }: TextState) {
  const { start, end } = selection;
  const sizedText = /\[([^\]]*)\]\(size:(\d{2}px|large)\)/g;
  const first = sizedText.exec(selectedText);
  if (first) {
    return { start, end, label: selectedText.replace(sizedText, "$1"), size: first[2] };
  }

  if (start === end) {
    const left = text.lastIndexOf("[", start - 1);
    const run = left >= 0 && /^\[([^\]]*)\]\(size:(\d{2}px|large)\)/.exec(text.slice(left));
    if (run && start <= left + 1 + run[1].length) {
      return { start: left, end: left + run[0].length, label: run[1], size: run[2] };
    }
  }

  const suffix = /^\]\(size:(\d{2}px|large)\)/.exec(text.slice(end));
  if (text[start - 1] === "[" && suffix) {
    return { start: start - 1, end: end + suffix[0].length, label: selectedText, size: suffix[1] };
  }
  return { start, end, label: selectedText, size: "" };
}

function FontSize({ disabled }: { disabled: boolean }) {
  const { commandOrchestrator, textarea } = useContext(EditorContext);
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!textarea || !commandOrchestrator) return;
    function sync() {
      const state = commandOrchestrator?.getState();
      if (state) setValue(selectedSize(state).size.replace("px", ""));
    }
    textarea.addEventListener("select", sync);
    textarea.addEventListener("click", sync);
    return () => {
      textarea.removeEventListener("select", sync);
      textarea.removeEventListener("click", sync);
    };
  }, [textarea, commandOrchestrator]);

  function apply(size: string) {
    const state = commandOrchestrator?.getState();
    if (!state || !commandOrchestrator) return;
    const { start, end, label, size: current } = selectedSize(state);
    if (size && (!/^\d{2}$/.test(size) || +size < minFontSize || +size > maxFontSize)) {
      setValue(current.replace("px", ""));
      return;
    }
    const api = commandOrchestrator.textApi;
    if (!size && !current) {
      setValue("");
      return;
    }
    const content = label || "텍스트";
    api.setSelectionRange({ start, end });
    const replacement = size
      ? content.replace(/[^\n]+(?:\n[^\n]+)*/g, (paragraph) => `[${paragraph}](size:${size}px)`)
      : content;
    api.replaceSelection(replacement);
    const single = size && replacement === `[${content}](size:${size}px)`;
    api.setSelectionRange(single
      ? { start: start + 1, end: start + 1 + content.length }
      : { start, end: start + replacement.length });
    setValue(size);
  }

  return (
    <span className="inline-flex items-center rounded border border-gray-300 bg-white text-xs text-gray-700">
      <input
        aria-label="글자 크기 (px)"
        className="w-10 py-1 text-center"
        inputMode="numeric"
        maxLength={2}
        title="글자 크기 (10~64px, Enter로 적용)"
        placeholder="기본"
        disabled={disabled}
        value={value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            apply(value);
          }
        }}
      />
      px
      <select
        aria-label="글자 크기 선택"
        className="w-6 cursor-pointer bg-transparent py-1"
        disabled={disabled}
        value=""
        onChange={(event) => apply(event.target.value === "default" ? "" : event.target.value)}
      >
        <option value="" disabled hidden />
        <option value="default">기본</option>
        {presets.map((size) => <option key={size} value={size}>{size}px</option>)}
      </select>
    </span>
  );
}

const fontSize: ICommand = {
  name: "fontSize",
  keyCommand: "fontSize",
  render: (_, disabled) => <FontSize disabled={disabled} />,
};

export const postCommands = [fontSize, commands.divider, ...commands.getCommands()];
