// Interpreter module exports
export { Lexer } from './lexer'
export type { Token, TokenType, LexerError } from './lexer'

export { Parser } from './parser'
export type {
  ASTNode,
  ProgramNode,
  BlockNode,
  VarDeclNode,
  ArrayDeclNode,
  AssignmentNode,
  ExpressionNode,
  ParserError,
} from './parser'

export { Interpreter } from './interpreter'
export type { ExecutionState, InterpreterError, InputRequest } from './interpreter'

// Convenience function to compile and create interpreter
import { Lexer } from './lexer'
import { Parser } from './parser'
import { Interpreter } from './interpreter'
import type { ExecutionState, InputRequest } from './interpreter'
import type { LexerError } from './lexer'
import type { ParserError } from './parser'

export interface CompileResult {
  success: boolean
  interpreter?: Interpreter
  errors: (LexerError | ParserError)[]
}

export function compile(source: string): CompileResult {
  // Tokenize
  const lexer = new Lexer(source)
  const { tokens, errors: lexerErrors } = lexer.tokenize()

  if (lexerErrors.length > 0) {
    return {
      success: false,
      errors: lexerErrors,
    }
  }

  // Parse
  const parser = new Parser(tokens)
  const { ast, errors: parserErrors } = parser.parse()

  if (parserErrors.length > 0 || !ast) {
    return {
      success: false,
      errors: parserErrors,
    }
  }

  // Create interpreter
  const interpreter = new Interpreter(ast)

  return {
    success: true,
    interpreter,
    errors: [],
  }
}

// Type guards
export function isInputRequest(
  state: ExecutionState | InputRequest
): state is InputRequest {
  return (state as InputRequest).type === 'input'
}
