import React, { useEffect, useRef } from "react";
import Codemirror from "codemirror";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/dracula.css";
import "codemirror/mode/clike/clike";
import "codemirror/addon/edit/closetag";
import "codemirror/addon/edit/closebrackets";

const Editor = ({ code, ready, onCodeChange }) => {
  const editorRef = useRef(null);
  const textareaRef = useRef(null);
  const changeRef = useRef(onCodeChange);
  changeRef.current = onCodeChange;

  useEffect(() => {
    const editor = Codemirror.fromTextArea(textareaRef.current, {
      mode:"text/x-c++src", theme:"dracula", autoCloseTags:true,
      autoCloseBrackets:true, lineNumbers:true, lineWrapping:true, readOnly:true,
    });
    editorRef.current = editor;
    const change = (instance, event) => {
      if (event.origin !== "setValue") changeRef.current(instance.getValue());
    };
    editor.on("change",change);
    return () => {
      editor.off("change",change);
      editor.toTextArea();
      editorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (editor && editor.getValue() !== code) {
      const cursor = editor.getCursor();
      editor.setValue(code);
      editor.setCursor(cursor);
    }
  },[code]);
  useEffect(() => { editorRef.current?.setOption("readOnly",!ready); },[ready]);

  return <textarea ref={textareaRef} id="realtimeEditor" aria-label="Collaborative C++ editor" />;
};
export default Editor;
