import * as vscode from "vscode";

export type KatexUris = {
  css: string;
  js: string;
  autoRender: string;
};

export function katexMediaRoot(extensionUri: vscode.Uri): vscode.Uri {
  return vscode.Uri.joinPath(extensionUri, "media", "katex");
}

export function getKatexUris(webview: vscode.Webview, extensionUri: vscode.Uri): KatexUris {
  const root = katexMediaRoot(extensionUri);
  return {
    css: webview.asWebviewUri(vscode.Uri.joinPath(root, "katex.min.css")).toString(),
    js: webview.asWebviewUri(vscode.Uri.joinPath(root, "katex.min.js")).toString(),
    autoRender: webview
      .asWebviewUri(vscode.Uri.joinPath(root, "contrib", "auto-render.min.js"))
      .toString(),
  };
}

/** Shared webview JS: escape then KaTeX auto-render. Requires esc() and renderMathInElement. */
export const MATH_RENDER_JS = `
function renderMathHtml(text) {
  const wrapped = document.createElement('div');
  wrapped.innerHTML = esc(text).replace(/\\n/g, '<br>');
  if (typeof renderMathInElement === 'function') {
    renderMathInElement(wrapped, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '\\\\[', right: '\\\\]', display: true},
        {left: '$', right: '$', display: false},
        {left: '\\\\(', right: '\\\\)', display: false}
      ],
      throwOnError: false
    });
  }
  return wrapped.innerHTML;
}
`;
