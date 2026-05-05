import React from 'react';
import Editor from '@monaco-editor/react';

const MONACO_LANGUAGE_MAP = {
  javascript: 'javascript',
  python: 'python',
  cpp: 'cpp',
  java: 'java',
};

const CodeEditor = ({
  code = '',
  language = 'javascript',
  onChange,
  readOnly = false,
  height = '100%',
}) => {
  const handleEditorMount = (editor, monaco) => {
    monaco.editor.defineTheme('arena-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#212121',
        'editor.lineHighlightBackground': '#2a2a2a',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#94a3b8',
      },
    });
    monaco.editor.setTheme('arena-dark');
  };

  return (
    <Editor
      height={height}
      language={MONACO_LANGUAGE_MAP[language] || language}
      value={code}
      onChange={onChange}
      onMount={handleEditorMount}
      theme="arena-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        lineNumbers: 'on',
        roundedSelection: true,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        readOnly,
        padding: { top: 12, bottom: 12 },
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6,
        },
      }}
    />
  );
};

export default CodeEditor;
