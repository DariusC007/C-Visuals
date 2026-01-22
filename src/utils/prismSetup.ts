import Prism from 'prismjs'
import 'prismjs/components/prism-clike'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'

// Post-process highlighted HTML to color std, cin, cout, endl
export function postProcessHighlight(html: string): string {
  // Replace std with purple span
  html = html.replace(/\bstd\b(?![^<]*>)/g, '<span class="token std-namespace">std</span>')
  // Replace cin, cout, endl with green span (when not already in a token)
  html = html.replace(/\b(cin|cout|endl)\b(?![^<]*>)/g, '<span class="token iostream">$1</span>')
  return html
}

// Highlight C++ code with post-processing
export function highlightCpp(code: string): string {
  const highlighted = Prism.highlight(code, Prism.languages.cpp, 'cpp')
  return postProcessHighlight(highlighted)
}

// Highlight a single line of C++ code
export function highlightCppLine(line: string): string {
  return highlightCpp(line)
}

// Tokenize C++ code for more control
export function tokenizeCpp(code: string): (Prism.Token | string)[] {
  return Prism.tokenize(code, Prism.languages.cpp)
}
