// C++ Lexer for Bac-level subset
// Tokenizes C++ code into a stream of tokens

export type TokenType =
  // Literals
  | 'NUMBER'
  | 'STRING'
  | 'CHAR_LITERAL'
  | 'IDENTIFIER'
  // Keywords
  | 'INT'
  | 'LONG'
  | 'STRING_TYPE'
  | 'BOOL'
  | 'CHAR'
  | 'FLOAT'
  | 'DOUBLE'
  | 'VOID'
  | 'IF'
  | 'ELSE'
  | 'FOR'
  | 'WHILE'
  | 'DO'
  | 'SWITCH'
  | 'CASE'
  | 'DEFAULT'
  | 'BREAK'
  | 'CONTINUE'
  | 'CIN'
  | 'COUT'
  | 'ENDL'
  | 'RETURN'
  // OOP Keywords
  | 'STRUCT'
  | 'CLASS'
  | 'PUBLIC'
  | 'PRIVATE'
  | 'PROTECTED'
  | 'THIS'
  | 'NEW'
  | 'DELETE'
  | 'NULL'
  | 'NULLPTR'
  | 'TRUE'
  | 'FALSE'
  // Operators
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'SLASH'
  | 'PERCENT'
  | 'ASSIGN'
  | 'PLUS_ASSIGN'
  | 'MINUS_ASSIGN'
  | 'STAR_ASSIGN'
  | 'SLASH_ASSIGN'
  | 'INCREMENT'
  | 'DECREMENT'
  | 'LT'
  | 'GT'
  | 'LTE'
  | 'GTE'
  | 'EQ'
  | 'NEQ'
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'AMPERSAND'
  | 'STREAM_IN'
  | 'STREAM_OUT'
  | 'DOT'
  | 'ARROW'
  | 'SCOPE'
  // Delimiters
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'LBRACKET'
  | 'RBRACKET'
  | 'SEMICOLON'
  | 'COMMA'
  | 'COLON'
  // Special
  | 'EOF'
  | 'NEWLINE'

export interface Token {
  type: TokenType
  value: string
  line: number
  column: number
}

export interface LexerError {
  message: string
  line: number
  column: number
}

const KEYWORDS: Record<string, TokenType> = {
  'int': 'INT',
  'long': 'LONG',
  'string': 'STRING_TYPE',
  'bool': 'BOOL',
  'char': 'CHAR',
  'float': 'FLOAT',
  'double': 'DOUBLE',
  'void': 'VOID',
  'if': 'IF',
  'else': 'ELSE',
  'for': 'FOR',
  'while': 'WHILE',
  'do': 'DO',
  'switch': 'SWITCH',
  'case': 'CASE',
  'default': 'DEFAULT',
  'break': 'BREAK',
  'continue': 'CONTINUE',
  'cin': 'CIN',
  'cout': 'COUT',
  'endl': 'ENDL',
  'return': 'RETURN',
  'struct': 'STRUCT',
  'class': 'CLASS',
  'public': 'PUBLIC',
  'private': 'PRIVATE',
  'protected': 'PROTECTED',
  'this': 'THIS',
  'new': 'NEW',
  'delete': 'DELETE',
  'NULL': 'NULL',
  'nullptr': 'NULLPTR',
  'true': 'TRUE',
  'false': 'FALSE',
}

export class Lexer {
  private source: string
  private tokens: Token[] = []
  private current = 0
  private line = 1
  private column = 1
  private errors: LexerError[] = []

  constructor(source: string) {
    // Replace common includes and using namespace with empty lines to preserve line numbers
    this.source = source
      .replace(/#include\s*<[^>]+>/g, (match) => ' '.repeat(match.length))
      .replace(/using\s+namespace\s+std\s*;/g, (match) => ' '.repeat(match.length))
  }

  tokenize(): { tokens: Token[]; errors: LexerError[] } {
    while (!this.isAtEnd()) {
      this.scanToken()
    }

    this.tokens.push({
      type: 'EOF',
      value: '',
      line: this.line,
      column: this.column,
    })

    return { tokens: this.tokens, errors: this.errors }
  }

  private scanToken(): void {
    const char = this.advance()

    switch (char) {
      case '(':
        this.addToken('LPAREN', '(')
        break
      case ')':
        this.addToken('RPAREN', ')')
        break
      case '{':
        this.addToken('LBRACE', '{')
        break
      case '}':
        this.addToken('RBRACE', '}')
        break
      case '[':
        this.addToken('LBRACKET', '[')
        break
      case ']':
        this.addToken('RBRACKET', ']')
        break
      case ';':
        this.addToken('SEMICOLON', ';')
        break
      case ',':
        this.addToken('COMMA', ',')
        break
      case '+':
        if (this.match('+')) {
          this.addToken('INCREMENT', '++')
        } else if (this.match('=')) {
          this.addToken('PLUS_ASSIGN', '+=')
        } else {
          this.addToken('PLUS', '+')
        }
        break
      case '-':
        if (this.match('-')) {
          this.addToken('DECREMENT', '--')
        } else if (this.match('=')) {
          this.addToken('MINUS_ASSIGN', '-=')
        } else if (this.match('>')) {
          this.addToken('ARROW', '->')
        } else {
          this.addToken('MINUS', '-')
        }
        break
      case '*':
        if (this.match('=')) {
          this.addToken('STAR_ASSIGN', '*=')
        } else {
          this.addToken('STAR', '*')
        }
        break
      case '/':
        if (this.match('/')) {
          // Single-line comment
          while (this.peek() !== '\n' && !this.isAtEnd()) {
            this.advance()
          }
        } else if (this.match('*')) {
          // Multi-line comment
          while (!this.isAtEnd()) {
            if (this.peek() === '*' && this.peekNext() === '/') {
              this.advance()
              this.advance()
              break
            }
            if (this.peek() === '\n') {
              this.line++
              this.column = 0
            }
            this.advance()
          }
        } else if (this.match('=')) {
          this.addToken('SLASH_ASSIGN', '/=')
        } else {
          this.addToken('SLASH', '/')
        }
        break
      case '%':
        this.addToken('PERCENT', '%')
        break
      case '.':
        this.addToken('DOT', '.')
        break
      case ':':
        if (this.match(':')) {
          this.addToken('SCOPE', '::')
        } else {
          this.addToken('COLON', ':')
        }
        break
      case '=':
        if (this.match('=')) {
          this.addToken('EQ', '==')
        } else {
          this.addToken('ASSIGN', '=')
        }
        break
      case '!':
        if (this.match('=')) {
          this.addToken('NEQ', '!=')
        } else {
          this.addToken('NOT', '!')
        }
        break
      case '<':
        if (this.match('<')) {
          this.addToken('STREAM_OUT', '<<')
        } else if (this.match('=')) {
          this.addToken('LTE', '<=')
        } else {
          this.addToken('LT', '<')
        }
        break
      case '>':
        if (this.match('>')) {
          this.addToken('STREAM_IN', '>>')
        } else if (this.match('=')) {
          this.addToken('GTE', '>=')
        } else {
          this.addToken('GT', '>')
        }
        break
      case '&':
        if (this.match('&')) {
          this.addToken('AND', '&&')
        } else {
          this.addToken('AMPERSAND', '&')
        }
        break
      case '|':
        if (this.match('|')) {
          this.addToken('OR', '||')
        }
        break
      case '"':
        this.string()
        break
      case "'":
        this.charLiteral()
        break
      case '\n':
        this.line++
        this.column = 1
        break
      case ' ':
      case '\r':
      case '\t':
        // Ignore whitespace
        break
      default:
        if (this.isDigit(char)) {
          this.number()
        } else if (this.isAlpha(char)) {
          this.identifier()
        } else {
          this.errors.push({
            message: `Caracter nerecunoscut: '${char}'`,
            line: this.line,
            column: this.column - 1,
          })
        }
    }
  }

  private string(): void {
    const startLine = this.line
    const startColumn = this.column - 1
    let value = ''

    while (this.peek() !== '"' && !this.isAtEnd()) {
      if (this.peek() === '\n') {
        this.errors.push({
          message: 'Șirul de caractere nu este închis.',
          line: startLine,
          column: startColumn,
        })
        return
      }
      if (this.peek() === '\\') {
        this.advance()
        const escaped = this.advance()
        switch (escaped) {
          case 'n':
            value += '\n'
            break
          case 't':
            value += '\t'
            break
          case '"':
            value += '"'
            break
          case '\\':
            value += '\\'
            break
          default:
            value += escaped
        }
      } else {
        value += this.advance()
      }
    }

    if (this.isAtEnd()) {
      this.errors.push({
        message: 'Șirul de caractere nu este închis.',
        line: startLine,
        column: startColumn,
      })
      return
    }

    this.advance() // Closing "
    this.addToken('STRING', value)
  }

  private charLiteral(): void {
    const startLine = this.line
    const startColumn = this.column - 1
    let value = ''

    if (this.isAtEnd() || this.peek() === '\n') {
      this.errors.push({
        message: 'Caracterul literal nu este închis.',
        line: startLine,
        column: startColumn,
      })
      return
    }

    // Handle escape sequences
    if (this.peek() === '\\') {
      this.advance()
      const escaped = this.advance()
      switch (escaped) {
        case 'n':
          value = '\n'
          break
        case 't':
          value = '\t'
          break
        case '0':
          value = '\0'
          break
        case "'":
          value = "'"
          break
        case '\\':
          value = '\\'
          break
        default:
          value = escaped
      }
    } else {
      value = this.advance()
    }

    if (this.peek() !== "'") {
      this.errors.push({
        message: 'Caracterul literal trebuie să conțină exact un caracter.',
        line: startLine,
        column: startColumn,
      })
      // Skip to closing quote if exists
      while (!this.isAtEnd() && this.peek() !== "'" && this.peek() !== '\n') {
        this.advance()
      }
    }

    if (!this.isAtEnd() && this.peek() === "'") {
      this.advance() // Closing '
    }
    
    this.addToken('CHAR_LITERAL', value)
  }

  private number(): void {
    const startColumn = this.column - 1
    let value = this.source[this.current - 1]

    while (this.isDigit(this.peek())) {
      value += this.advance()
    }

    // Check for long long suffix
    if (this.peek() === 'L' || this.peek() === 'l') {
      this.advance()
      if (this.peek() === 'L' || this.peek() === 'l') {
        this.advance()
      }
    }

    this.tokens.push({
      type: 'NUMBER',
      value,
      line: this.line,
      column: startColumn,
    })
  }

  private identifier(): void {
    const startColumn = this.column - 1
    let value = this.source[this.current - 1]

    while (this.isAlphaNumeric(this.peek())) {
      value += this.advance()
    }

    // Check for "long long"
    if (value === 'long' && this.peekWord() === 'long') {
      this.skipWhitespace()
      while (this.isAlphaNumeric(this.peek())) {
        this.advance()
      }
      this.tokens.push({
        type: 'LONG',
        value: 'long long',
        line: this.line,
        column: startColumn,
      })
      return
    }

    const type = KEYWORDS[value] || 'IDENTIFIER'
    this.tokens.push({
      type,
      value,
      line: this.line,
      column: startColumn,
    })
  }

  private peekWord(): string {
    let i = this.current
    while (i < this.source.length && /\s/.test(this.source[i])) {
      i++
    }
    let word = ''
    while (i < this.source.length && /[a-zA-Z_]/.test(this.source[i])) {
      word += this.source[i]
      i++
    }
    return word
  }

  private skipWhitespace(): void {
    while (!this.isAtEnd() && /\s/.test(this.peek())) {
      if (this.peek() === '\n') {
        this.line++
        this.column = 0
      }
      this.advance()
    }
  }

  private isAtEnd(): boolean {
    return this.current >= this.source.length
  }

  private advance(): string {
    this.column++
    return this.source[this.current++]
  }

  private peek(): string {
    if (this.isAtEnd()) return '\0'
    return this.source[this.current]
  }

  private peekNext(): string {
    if (this.current + 1 >= this.source.length) return '\0'
    return this.source[this.current + 1]
  }

  private match(expected: string): boolean {
    if (this.isAtEnd()) return false
    if (this.source[this.current] !== expected) return false
    this.current++
    this.column++
    return true
  }

  private addToken(type: TokenType, value: string): void {
    this.tokens.push({
      type,
      value,
      line: this.line,
      column: this.column - value.length,
    })
  }

  private isDigit(char: string): boolean {
    return char >= '0' && char <= '9'
  }

  private isAlpha(char: string): boolean {
    return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || char === '_'
  }

  private isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char)
  }
}
