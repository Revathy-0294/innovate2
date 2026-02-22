import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import * as monaco from "monaco-editor"
/* ---------- Helper: file extension → language ---------- */
function getLanguage(filename) {
  const ext = filename.split(".").pop();
  const map = {
    js: "javascript",
    jsx: "javascript",
    html: "html",
    css: "css",
    json: "json",
    py: "python",
  };
  return map[ext] || "plaintext";
}

/* ---------- Helper: format code content ---------- */
function formatContent(content, language) {
  try {
    if (language === "json") {
      const parsed = JSON.parse(content);
      return JSON.stringify(parsed, null, 2);
    } else if (language === "css") {
      // Basic CSS formatting: add newlines after closing braces and semicolons
      return content
        .replace(/\s*{\s*/g, " {\n  ")
        .replace(/;\s*/g, ";\n  ")
        .replace(/}\s*/g, "\n}\n")
        .replace(/\n\s*\n/g, "\n");
    }
  } catch (e) {
    // If formatting fails, return original content
    return content;
  }
  return content;
}

/* ---------- File Tree ---------- */
function Tree({ node, onOpen }) {
  const handleClick = (e) => {
    e.stopPropagation();
    if (node.type === "file") {
      onOpen(node);
    }
  };

  return (
    <div style={{ paddingLeft: 16 }}>
      <div
        onClick={handleClick}
        style={{
          cursor: node.type === "file" ? "pointer" : "default",
          color: node.type === "file" ? "#ccc" : "#fff",
          padding: "2px 0",
        }}
      >
        {node.type === "folder" ? "📁" : "📄"} {node.name}
      </div>

      {node.type === "folder" &&
        node.children.map((child) => (
          <Tree key={child.path} node={child} onOpen={onOpen} />
        ))}
    </div>
  );
}

/* ---------- Main App ---------- */
export default function App() {
  const [tree, setTree] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3001/api/projects/netflix_clone/tree")
      .then((res) => res.json())
      .then(setTree);
  }, []);

  const openFile = async (file) => {
    setActiveFile(file);
    setContent("");
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch(
        `http://localhost:3001/api/projects/netflix_clone/file?path=${encodeURIComponent(file.path)}`
      );
      if (!res.ok) {
        throw new Error(`Failed to load file: ${res.statusText}`);
      }
      const text = await res.text();
      const language = getLanguage(file.name);
      const formattedContent = formatContent(text, language);
      setContent(formattedContent);
    } catch (err) {
      setError(err.message);
      setContent("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#1e1e1e",
      }}
    >
      {/* LEFT: EXPLORER */}
      <div
        style={{
          width: 260,
          borderRight: "1px solid #333",
          padding: 10,
          overflow: "auto",
        }}
      >
        <div style={{ color: "#fff", fontWeight: "bold", marginBottom: 8 }}>
          EXPLORER
        </div>

        {tree.map((node) => (
          <Tree key={node.path} node={node} onOpen={openFile} />
        ))}
      </div>

      {/* RIGHT: EDITOR */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {activeFile ? (
          loading ? (
            <div style={{ padding: 20, color: "#aaa" }}>
              Loading {activeFile.name}...
            </div>
          ) : error ? (
            <div style={{ padding: 20, color: "#f44" }}>
              Error: {error}
            </div>
          ) : (
            <Editor
              theme="vs-dark"
              onMount={(editor) => {
                editor.getAction("editor.action.formatDocument").run();
              }}
              language={getLanguage(activeFile.name)}
              value={content}
              height={1000}
              width={1000}
              
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                readOnly: false,
                formatOnPaste : true ,
                formatOnType : true
              }}
              style={{ flex: 1 }}
            />
          )
        ) : (
          <div style={{ padding: 20, color: "#aaa" }}>
            Click a file to view its content
          </div>
        )}
      </div>
    </div>
  );
}