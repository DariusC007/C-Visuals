// C++ Parser for Bac-level subset
// Builds an AST from tokens

import type { Token, TokenType } from './lexer'

// Type definitions for C++ types
export type CppType = 
  | 'int' 
  | 'long long' 
  | 'string' 
  | 'bool' 
  | 'char' 
  | 'float' 
  | 'double' 
  | 'void'
  | { pointer: CppType }      // Pointer type: int*, string*, etc.
  | { reference: CppType }    // Reference type: int&, string&, etc.
  | { struct: string }        // Struct type by name
  | { class: string }         // Class type by name

// AST Node Types
export type ASTNode =
  | ProgramNode
  | MainFunctionNode
  | BlockNode
  | VarDeclNode
  | ArrayDeclNode
  | DeclListNode
  | DeleteNode
  | AssignmentNode
  | ArrayAssignmentNode
  | IfNode
  | ForNode
  | WhileNode
  | DoWhileNode
  | CinNode
  | CoutNode
  | ExpressionNode
  | ReturnNode
  | BreakNode
  | ContinueNode
  | FunctionDeclNode
  | StructDeclNode
  | ClassDeclNode
  | MemberAssignmentNode

export interface ProgramNode {
  type: 'Program'
  structs: StructDeclNode[]
  classes: ClassDeclNode[]
  functions: FunctionDeclNode[]
  globals: (VarDeclNode | ArrayDeclNode | DeclListNode)[]
  main: MainFunctionNode | null
  line: number
}

export interface MainFunctionNode {
  type: 'MainFunction'
  body: BlockNode
  line: number
}

export interface BlockNode {
  type: 'Block'
  statements: ASTNode[]
  line: number
}

export interface VarDeclNode {
  type: 'VarDecl'
  varType: CppType
  name: string
  isPointer: boolean
  isReference: boolean
  initializer: ExpressionNode | null
  line: number
}

export interface ArrayDeclNode {
  type: 'ArrayDecl'
  varType: CppType
  name: string
  size: ExpressionNode
  initializer: ExpressionNode[] | null
  line: number
}

// Several declarators in one statement: int a = 7, b, v[10];
export interface DeclListNode {
  type: 'DeclList'
  declarations: (VarDeclNode | ArrayDeclNode)[]
  line: number
}

export interface DeleteNode {
  type: 'Delete'
  operand: ExpressionNode
  line: number
}

export type AssignmentOperator = '=' | '+=' | '-=' | '*=' | '/='

export interface AssignmentNode {
  type: 'Assignment'
  name: string
  dereference?: boolean // *name = value
  operator: AssignmentOperator
  value: ExpressionNode
  line: number
}

export interface ArrayAssignmentNode {
  type: 'ArrayAssignment'
  name: string
  index: ExpressionNode
  operator: AssignmentOperator
  value: ExpressionNode
  line: number
}

export interface MemberAssignmentNode {
  type: 'MemberAssignment'
  object: ExpressionNode
  member: string
  operator: AssignmentOperator
  value: ExpressionNode
  line: number
}

export interface IfNode {
  type: 'If'
  condition: ExpressionNode
  thenBranch: BlockNode | ASTNode
  elseBranch: BlockNode | ASTNode | null
  line: number
}

export interface ForNode {
  type: 'For'
  init: VarDeclNode | ArrayDeclNode | DeclListNode | AssignmentNode | IncrementNode | null
  condition: ExpressionNode | null
  update: AssignmentNode | IncrementNode | null
  body: BlockNode | ASTNode
  line: number
}

export interface IncrementNode {
  type: 'Increment'
  name: string
  operator: '++' | '--'
  prefix: boolean
  line: number
}

export interface WhileNode {
  type: 'While'
  condition: ExpressionNode
  body: BlockNode | ASTNode
  line: number
}

export interface DoWhileNode {
  type: 'DoWhile'
  body: BlockNode | ASTNode
  condition: ExpressionNode
  line: number
}

export interface CinNode {
  type: 'Cin'
  targets: (string | { name: string; index: ExpressionNode } | MemberAccessNode)[]
  line: number
}

export interface CoutNode {
  type: 'Cout'
  expressions: (ExpressionNode | 'endl')[]
  line: number
}

export interface ReturnNode {
  type: 'Return'
  value: ExpressionNode | null
  line: number
}

export interface BreakNode {
  type: 'Break'
  line: number
}

export interface ContinueNode {
  type: 'Continue'
  line: number
}

// Function declaration
export interface FunctionDeclNode {
  type: 'FunctionDecl'
  name: string
  returnType: CppType
  parameters: ParameterNode[]
  body: BlockNode
  line: number
}

export interface ParameterNode {
  type: 'Parameter'
  paramType: CppType
  name: string
  isReference: boolean
  isArray: boolean
  line: number
}

// Struct declaration
export interface StructDeclNode {
  type: 'StructDecl'
  name: string
  members: StructMemberNode[]
  line: number
}

export interface StructMemberNode {
  type: 'StructMember'
  memberType: CppType
  name: string
  isPointer: boolean
  isArray: boolean
  arraySize?: ExpressionNode
  line: number
}

// Class declaration
export interface ClassDeclNode {
  type: 'ClassDecl'
  name: string
  publicMembers: ClassMemberNode[]
  privateMembers: ClassMemberNode[]
  publicMethods: MethodDeclNode[]
  privateMethods: MethodDeclNode[]
  constructor: MethodDeclNode | null
  line: number
}

export interface ClassMemberNode {
  type: 'ClassMember'
  memberType: CppType
  name: string
  isPointer: boolean
  line: number
}

export interface MethodDeclNode {
  type: 'MethodDecl'
  name: string
  returnType: CppType
  parameters: ParameterNode[]
  body: BlockNode
  line: number
}

// Expression types
export type ExpressionNode =
  | NumberLiteralNode
  | StringLiteralNode
  | BoolLiteralNode
  | CharLiteralNode
  | NullLiteralNode
  | IdentifierNode
  | ArrayAccessNode
  | BinaryOpNode
  | UnaryOpNode
  | IncrementNode
  | FunctionCallNode
  | MemberAccessNode
  | PointerMemberAccessNode
  | DereferenceNode
  | AddressOfNode
  | NewExpressionNode
  | ThisNode

export interface NumberLiteralNode {
  type: 'NumberLiteral'
  value: number
  line: number
}

export interface StringLiteralNode {
  type: 'StringLiteral'
  value: string
  line: number
}

export interface BoolLiteralNode {
  type: 'BoolLiteral'
  value: boolean
  line: number
}

export interface CharLiteralNode {
  type: 'CharLiteral'
  value: string
  line: number
}

export interface NullLiteralNode {
  type: 'NullLiteral'
  line: number
}

export interface IdentifierNode {
  type: 'Identifier'
  name: string
  line: number
}

export interface ArrayAccessNode {
  type: 'ArrayAccess'
  name: string
  index: ExpressionNode
  line: number
}

export interface BinaryOpNode {
  type: 'BinaryOp'
  operator: string
  left: ExpressionNode
  right: ExpressionNode
  line: number
}

export interface UnaryOpNode {
  type: 'UnaryOp'
  operator: string
  operand: ExpressionNode
  line: number
}

export interface FunctionCallNode {
  type: 'FunctionCall'
  name: string
  arguments: ExpressionNode[]
  line: number
}

export interface MemberAccessNode {
  type: 'MemberAccess'
  object: ExpressionNode
  member: string
  line: number
}

export interface PointerMemberAccessNode {
  type: 'PointerMemberAccess'
  pointer: ExpressionNode
  member: string
  line: number
}

export interface DereferenceNode {
  type: 'Dereference'
  operand: ExpressionNode
  line: number
}

export interface AddressOfNode {
  type: 'AddressOf'
  operand: ExpressionNode
  line: number
}

export interface NewExpressionNode {
  type: 'NewExpression'
  allocType: CppType
  arguments?: ExpressionNode[]
  arraySize?: ExpressionNode
  line: number
}

export interface ThisNode {
  type: 'This'
  line: number
}

export interface ParserError {
  message: string
  line: number
  column: number
}

export class Parser {
  private tokens: Token[]
  private current = 0
  private errors: ParserError[] = []
  private definedTypes: Set<string> = new Set() // Track struct/class names

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  parse(): { ast: ProgramNode | null; errors: ParserError[] } {
    try {
      const program = this.program()
      return { ast: program, errors: this.errors }
    } catch (error) {
      if (error instanceof Error) {
        this.errors.push({
          message: error.message,
          line: this.peek().line,
          column: this.peek().column,
        })
      }
      return { ast: null, errors: this.errors }
    }
  }

  private program(): ProgramNode {
    const line = this.peek().line
    const structs: StructDeclNode[] = []
    const classes: ClassDeclNode[] = []
    const functions: FunctionDeclNode[] = []
    const globals: ProgramNode['globals'] = []
    let mainFunc: MainFunctionNode | null = null

    while (!this.isAtEnd()) {
      // Parse struct declarations
      if (this.check('STRUCT')) {
        const structDecl = this.structDeclaration()
        structs.push(structDecl)
        this.definedTypes.add(structDecl.name)
        continue
      }

      // Parse class declarations
      if (this.check('CLASS')) {
        const classDecl = this.classDeclaration()
        classes.push(classDecl)
        this.definedTypes.add(classDecl.name)
        continue
      }

      // Check for function declarations (including main)
      if (this.isTypeKeyword() || this.isDefinedType()) {
        const savedCurrent = this.current
        
        // Try to parse as function
        const type = this.parseType()
        
        if (this.check('IDENTIFIER')) {
          const name = this.peek().value
          this.advance()
          
          if (this.check('LPAREN')) {
            if (name === 'main') {
              this.consume('LPAREN', 'Se așteaptă "("')
              this.consume('RPAREN', 'Se așteaptă ")"')
              const body = this.block()
              mainFunc = {
                type: 'MainFunction',
                body,
                line,
              }
            } else {
              // Parse function declaration
              const func = this.functionDeclaration(type, name, this.tokens[savedCurrent].line)
              if (func) functions.push(func)
            }
            continue
          }
        }
        
        // Not a function, so it declares global variables
        this.current = savedCurrent
        globals.push(this.varDeclaration())
        continue
      }

      this.advance()
    }

    if (!mainFunc) {
      this.errors.push({
        message: 'Nu s-a găsit funcția main(). Programul trebuie să conțină int main() { ... }',
        line: 1,
        column: 1,
      })
    }

    return {
      type: 'Program',
      structs,
      classes,
      functions,
      globals,
      main: mainFunc,
      line,
    }
  }

  private isTypeKeyword(): boolean {
    return this.check('INT') || this.check('LONG') || this.check('STRING_TYPE') ||
           this.check('BOOL') || this.check('CHAR') || this.check('FLOAT') ||
           this.check('DOUBLE') || this.check('VOID')
  }

  private isDefinedType(): boolean {
    if (!this.check('IDENTIFIER')) return false
    return this.definedTypes.has(this.peek().value)
  }

  private structDeclaration(): StructDeclNode {
    const line = this.peek().line
    this.consume('STRUCT', 'Se așteaptă "struct"')
    const name = this.consume('IDENTIFIER', 'Se așteaptă numele struct-ului').value
    this.consume('LBRACE', 'Se așteaptă "{" pentru corpul struct-ului')

    const members: StructMemberNode[] = []
    while (!this.check('RBRACE') && !this.isAtEnd()) {
      const memberType = this.parseType()
      
      // Check for pointer
      let isPointer = false
      if (this.check('STAR')) {
        this.advance()
        isPointer = true
      }

      const memberName = this.consume('IDENTIFIER', 'Se așteaptă numele membrului').value

      // Check for array
      let isArray = false
      let arraySize: ExpressionNode | undefined
      if (this.check('LBRACKET')) {
        this.advance()
        isArray = true
        arraySize = this.expression()
        this.consume('RBRACKET', 'Se așteaptă "]"')
      }

      this.consume('SEMICOLON', 'Se așteaptă ";" după declarația membrului')

      members.push({
        type: 'StructMember',
        memberType,
        name: memberName,
        isPointer,
        isArray,
        arraySize,
        line,
      })
    }

    this.consume('RBRACE', 'Se așteaptă "}" pentru închiderea struct-ului')
    this.consume('SEMICOLON', 'Se așteaptă ";" după declarația struct-ului')

    return {
      type: 'StructDecl',
      name,
      members,
      line,
    }
  }

  private classDeclaration(): ClassDeclNode {
    const line = this.peek().line
    this.consume('CLASS', 'Se așteaptă "class"')
    const name = this.consume('IDENTIFIER', 'Se așteaptă numele clasei').value
    this.consume('LBRACE', 'Se așteaptă "{" pentru corpul clasei')

    const publicMembers: ClassMemberNode[] = []
    const privateMembers: ClassMemberNode[] = []
    const publicMethods: MethodDeclNode[] = []
    const privateMethods: MethodDeclNode[] = []
    let constructor: MethodDeclNode | null = null
    let accessLevel: 'public' | 'private' = 'private' // Default in C++

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      // Check for access specifiers
      if (this.check('PUBLIC')) {
        this.advance()
        this.consume('COLON', 'Se așteaptă ":" după "public"')
        accessLevel = 'public'
        continue
      }
      if (this.check('PRIVATE')) {
        this.advance()
        this.consume('COLON', 'Se așteaptă ":" după "private"')
        accessLevel = 'private'
        continue
      }
      if (this.check('PROTECTED')) {
        this.advance()
        this.consume('COLON', 'Se așteaptă ":"')
        accessLevel = 'private' // Treat protected as private for simplicity
        continue
      }

      // Check for constructor (same name as class)
      if (this.check('IDENTIFIER') && this.peek().value === name) {
        const methodLine = this.peek().line
        this.advance()
        constructor = this.methodDeclaration('void', name, methodLine, true)
        continue
      }

      // Parse member or method
      const memberType = this.parseType()
      
      let isPointer = false
      if (this.check('STAR')) {
        this.advance()
        isPointer = true
      }

      const memberName = this.consume('IDENTIFIER', 'Se așteaptă numele membrului').value

      if (this.check('LPAREN')) {
        // It's a method
        const method = this.methodDeclaration(memberType, memberName, line, false)
        if (accessLevel === 'public') {
          publicMethods.push(method)
        } else {
          privateMethods.push(method)
        }
      } else {
        // It's a member variable
        this.consume('SEMICOLON', 'Se așteaptă ";" după declarația membrului')
        const member: ClassMemberNode = {
          type: 'ClassMember',
          memberType,
          name: memberName,
          isPointer,
          line,
        }
        if (accessLevel === 'public') {
          publicMembers.push(member)
        } else {
          privateMembers.push(member)
        }
      }
    }

    this.consume('RBRACE', 'Se așteaptă "}" pentru închiderea clasei')
    this.consume('SEMICOLON', 'Se așteaptă ";" după declarația clasei')

    return {
      type: 'ClassDecl',
      name,
      publicMembers,
      privateMembers,
      publicMethods,
      privateMethods,
      constructor,
      line,
    }
  }

  private methodDeclaration(returnType: CppType, name: string, line: number, isConstructor: boolean): MethodDeclNode {
    this.consume('LPAREN', 'Se așteaptă "(" pentru parametri')
    const parameters = this.parseParameters()
    this.consume('RPAREN', 'Se așteaptă ")" după parametri')
    const body = this.block()

    return {
      type: 'MethodDecl',
      name,
      returnType: isConstructor ? 'void' : returnType,
      parameters,
      body,
      line,
    }
  }

  private functionDeclaration(returnType: CppType, name: string, line: number): FunctionDeclNode | null {
    this.consume('LPAREN', 'Se așteaptă "(" pentru parametri')
    const parameters = this.parseParameters()
    this.consume('RPAREN', 'Se așteaptă ")" după parametri')

    // Prototype: the definition comes later
    if (this.check('SEMICOLON')) {
      this.advance()
      return null
    }

    const body = this.block()

    return {
      type: 'FunctionDecl',
      name,
      returnType,
      parameters,
      body,
      line,
    }
  }

  private parseParameters(): ParameterNode[] {
    const params: ParameterNode[] = []

    if (!this.check('RPAREN')) {
      do {
        const declaredType = this.parseType()
        const isReference = typeof declaredType === 'object' && 'reference' in declaredType
        const paramType = isReference ? declaredType.reference : declaredType
        // Prototypes may leave parameters unnamed
        const paramName = this.check('IDENTIFIER') ? this.advance().value : ''

        let isArray = false
        if (this.check('LBRACKET')) {
          this.advance()
          if (!this.check('RBRACKET')) this.expression()
          this.consume('RBRACKET', 'Se așteaptă "]"')
          isArray = true
        }

        params.push({
          type: 'Parameter',
          paramType,
          name: paramName,
          isReference,
          isArray,
          line: this.previous().line,
        })
      } while (this.check('COMMA') && (this.advance(), true))
    }

    return params
  }

  private block(): BlockNode {
    const line = this.peek().line
    this.consume('LBRACE', 'Se așteaptă "{" pentru început de bloc')
    const statements: ASTNode[] = []

    while (!this.check('RBRACE') && !this.isAtEnd()) {
      const stmt = this.statement()
      if (stmt) {
        statements.push(stmt)
      }
    }

    this.consume('RBRACE', 'Se așteaptă "}" pentru sfârșit de bloc')

    return {
      type: 'Block',
      statements,
      line,
    }
  }

  private statement(): ASTNode | null {
    // Skip empty statements
    while (this.check('SEMICOLON')) {
      this.advance()
    }

    if (this.check('RBRACE') || this.isAtEnd()) {
      return null
    }

    // Type declarations (variables and arrays)
    if (this.isTypeKeyword() || this.isDefinedType()) {
      return this.varDeclaration()
    }

    if (this.check('IF')) {
      return this.ifStatement()
    }

    if (this.check('FOR')) {
      return this.forStatement()
    }

    if (this.check('WHILE')) {
      return this.whileStatement()
    }

    if (this.check('DO')) {
      return this.doWhileStatement()
    }

    if (this.check('CIN')) {
      return this.cinStatement()
    }

    if (this.check('COUT')) {
      return this.coutStatement()
    }

    if (this.check('RETURN')) {
      return this.returnStatement()
    }

    if (this.check('BREAK')) {
      const line = this.peek().line
      this.advance()
      this.consume('SEMICOLON', 'Se așteaptă ";" după "break"')
      return { type: 'Break', line }
    }

    if (this.check('CONTINUE')) {
      const line = this.peek().line
      this.advance()
      this.consume('SEMICOLON', 'Se așteaptă ";" după "continue"')
      return { type: 'Continue', line }
    }

    if (this.check('DELETE')) {
      return this.deleteStatement()
    }

    if (this.check('LBRACE')) {
      return this.block()
    }

    // Assignment or expression statement
    return this.expressionStatement()
  }

  private deleteStatement(): DeleteNode {
    const line = this.advance().line

    if (this.check('LBRACKET')) {
      this.advance()
      this.consume('RBRACKET', 'Se așteaptă "]" pentru delete[]')
    }

    const operand = this.expression()
    this.consume('SEMICOLON', 'Se așteaptă ";" după delete')

    return { type: 'Delete', operand, line }
  }

  private doWhileStatement(): DoWhileNode {
    const line = this.peek().line
    this.advance() // consume 'do'
    
    const body = this.check('LBRACE') ? this.block() : this.statement()
    
    this.consume('WHILE', 'Se așteaptă "while" după blocul do')
    this.consume('LPAREN', 'Se așteaptă "(" pentru condiție')
    const condition = this.expression()
    this.consume('RPAREN', 'Se așteaptă ")" după condiție')
    this.consume('SEMICOLON', 'Se așteaptă ";" după do-while')
    
    return {
      type: 'DoWhile',
      body: body!,
      condition,
      line,
    }
  }

  private varDeclaration(): VarDeclNode | ArrayDeclNode | DeclListNode {
    const line = this.peek().line
    const firstType = this.parseType()

    // In "int *p, x;" the * belongs to p only, so later declarators start from the base type
    let baseType = firstType
    while (typeof baseType === 'object' && ('pointer' in baseType || 'reference' in baseType)) {
      baseType = 'pointer' in baseType ? baseType.pointer : baseType.reference
    }

    const declarations = [this.declarator(firstType, line)]
    while (this.check('COMMA')) {
      this.advance()
      declarations.push(this.declarator(this.typeModifiers(baseType), line))
    }
    this.consume('SEMICOLON', 'Se așteaptă ";" după declarație')

    return declarations.length === 1 ? declarations[0] : { type: 'DeclList', declarations, line }
  }

  private declarator(varType: CppType, line: number): VarDeclNode | ArrayDeclNode {
    const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei').value

    if (this.check('LBRACKET')) {
      this.advance()
      const size = this.expression()
      this.consume('RBRACKET', 'Se așteaptă "]" după dimensiunea array-ului')

      let initializer: ExpressionNode[] | null = null
      if (this.check('ASSIGN')) {
        this.advance()
        this.consume('LBRACE', 'Se așteaptă "{" pentru inițializarea array-ului')
        initializer = []
        if (!this.check('RBRACE')) {
          initializer.push(this.expression())
          while (this.check('COMMA')) {
            this.advance()
            initializer.push(this.expression())
          }
        }
        this.consume('RBRACE', 'Se așteaptă "}" pentru închiderea inițializării')
      }

      return { type: 'ArrayDecl', varType, name, size, initializer, line }
    }

    let initializer: ExpressionNode | null = null
    if (this.check('ASSIGN')) {
      this.advance()
      initializer = this.expression()
    }

    return {
      type: 'VarDecl',
      varType,
      name,
      isPointer: typeof varType === 'object' && 'pointer' in varType,
      isReference: typeof varType === 'object' && 'reference' in varType,
      initializer,
      line,
    }
  }

  private parseType(): CppType {
    let baseType: CppType

    // Check for primitive types
    if (this.check('INT')) {
      this.advance()
      baseType = 'int'
    } else if (this.check('LONG')) {
      this.advance()
      baseType = 'long long'
    } else if (this.check('STRING_TYPE')) {
      this.advance()
      baseType = 'string'
    } else if (this.check('VOID')) {
      this.advance()
      baseType = 'void'
    } else if (this.check('BOOL')) {
      this.advance()
      baseType = 'bool'
    } else if (this.check('CHAR')) {
      this.advance()
      baseType = 'char'
    } else if (this.check('FLOAT')) {
      this.advance()
      baseType = 'float'
    } else if (this.check('DOUBLE')) {
      this.advance()
      baseType = 'double'
    } else if (this.check('IDENTIFIER') && this.isDefinedType()) {
      // User-defined type (struct or class)
      const typeName = this.advance().value
      if (this.definedTypes.has(typeName)) {
        // Could be struct or class - we'll treat both as struct for simplicity
        baseType = { struct: typeName }
      } else {
        throw new Error(`Tipul "${typeName}" nu este definit`)
      }
    } else {
      throw new Error('Se așteaptă un tip de date (int, long long, string, bool, char, float, double sau tip definit)')
    }

    return this.typeModifiers(baseType)
  }

  // Wraps a type in the pointer (*) and reference (&) modifiers that follow it
  private typeModifiers(baseType: CppType): CppType {
    while (this.check('STAR') || this.check('AMPERSAND')) {
      if (this.check('STAR')) {
        this.advance()
        baseType = { pointer: baseType }
      } else if (this.check('AMPERSAND')) {
        this.advance()
        baseType = { reference: baseType }
      }
    }

    return baseType
  }

  private ifStatement(): IfNode {
    const line = this.peek().line
    this.consume('IF', 'Se așteaptă "if"')
    this.consume('LPAREN', 'Se așteaptă "(" după if')
    const condition = this.expression()
    this.consume('RPAREN', 'Se așteaptă ")" după condiție')

    const thenBranch = this.check('LBRACE') ? this.block() : this.statement()!

    let elseBranch: BlockNode | ASTNode | null = null
    if (this.check('ELSE')) {
      this.advance()
      elseBranch = this.check('LBRACE') ? this.block() : this.statement()!
    }

    return {
      type: 'If',
      condition,
      thenBranch,
      elseBranch,
      line,
    }
  }

  private forStatement(): ForNode {
    const line = this.peek().line
    this.consume('FOR', 'Se așteaptă "for"')
    this.consume('LPAREN', 'Se așteaptă "(" după for')

    // Init
    let init: ForNode['init'] = null
    if (!this.check('SEMICOLON')) {
      if (this.isTypeKeyword() || this.isDefinedType()) {
        init = this.varDeclaration()
      } else {
        init = this.forAssignment()
        this.consume('SEMICOLON', 'Se așteaptă ";" după inițializare')
      }
    } else {
      this.advance()
    }

    // Condition
    let condition: ExpressionNode | null = null
    if (!this.check('SEMICOLON')) {
      condition = this.expression()
    }
    this.consume('SEMICOLON', 'Se așteaptă ";" după condiție')

    // Update
    let update: AssignmentNode | IncrementNode | null = null
    if (!this.check('RPAREN')) {
      update = this.forAssignment()
    }
    this.consume('RPAREN', 'Se așteaptă ")" după for')

    const body = this.check('LBRACE') ? this.block() : this.statement()!

    return {
      type: 'For',
      init,
      condition,
      update,
      body,
      line,
    }
  }

  private whileStatement(): WhileNode {
    const line = this.peek().line
    this.consume('WHILE', 'Se așteaptă "while"')
    this.consume('LPAREN', 'Se așteaptă "(" după while')
    const condition = this.expression()
    this.consume('RPAREN', 'Se așteaptă ")" după condiție')

    const body = this.check('LBRACE') ? this.block() : this.statement()!

    return {
      type: 'While',
      condition,
      body,
      line,
    }
  }

  private cinStatement(): CinNode {
    const line = this.peek().line
    this.consume('CIN', 'Se așteaptă "cin"')

    const targets: (string | { name: string; index: ExpressionNode })[] = []

    while (this.check('STREAM_IN')) {
      this.advance()
      const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei după >>').value

      if (this.check('LBRACKET')) {
        this.advance()
        const index = this.expression()
        this.consume('RBRACKET', 'Se așteaptă "]"')
        targets.push({ name, index })
      } else {
        targets.push(name)
      }
    }

    this.consume('SEMICOLON', 'Se așteaptă ";" după cin')

    return {
      type: 'Cin',
      targets,
      line,
    }
  }

  private coutStatement(): CoutNode {
    const line = this.peek().line
    this.consume('COUT', 'Se așteaptă "cout"')

    const expressions: (ExpressionNode | 'endl')[] = []

    while (this.check('STREAM_OUT')) {
      this.advance()
      if (this.check('ENDL')) {
        this.advance()
        expressions.push('endl')
      } else {
        expressions.push(this.expression())
      }
    }

    this.consume('SEMICOLON', 'Se așteaptă ";" după cout')

    return {
      type: 'Cout',
      expressions,
      line,
    }
  }

  private returnStatement(): ReturnNode {
    const line = this.peek().line
    this.consume('RETURN', 'Se așteaptă "return"')

    let value: ExpressionNode | null = null
    if (!this.check('SEMICOLON')) {
      value = this.expression()
    }

    this.consume('SEMICOLON', 'Se așteaptă ";" după return')

    return {
      type: 'Return',
      value,
      line,
    }
  }

  // Simplified assignment parser for for-loop init/update
  private forAssignment(): AssignmentNode | IncrementNode {
    const line = this.peek().line

    // Check for prefix increment/decrement
    if (this.check('INCREMENT') || this.check('DECREMENT')) {
      const op = this.advance().value as '++' | '--'
      const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei').value
      return {
        type: 'Increment',
        name,
        operator: op,
        prefix: true,
        line,
      }
    }

    const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei').value

    // Check for postfix increment/decrement
    if (this.check('INCREMENT') || this.check('DECREMENT')) {
      const op = this.advance().value as '++' | '--'
      return {
        type: 'Increment',
        name,
        operator: op,
        prefix: false,
        line,
      }
    }

    const operator = this.assignmentOperator()
    if (!operator) {
      throw new Error('Se așteaptă operator de atribuire (=, +=, -=, *=, /=) sau increment')
    }

    const value = this.expression()

    return {
      type: 'Assignment',
      name,
      operator,
      value,
      line,
    }
  }

  // Consumes an assignment operator, or returns null if the next token is not one
  private assignmentOperator(): AssignmentOperator | null {
    const tokens: TokenType[] = ['ASSIGN', 'PLUS_ASSIGN', 'MINUS_ASSIGN', 'STAR_ASSIGN', 'SLASH_ASSIGN']
    if (!tokens.some((type) => this.check(type))) return null
    return this.advance().value as AssignmentOperator
  }

  private expressionStatement(): ASTNode {
    const node = this.assignmentOrExpressionStatement()
    this.consume('SEMICOLON', 'Se așteaptă ";" după expresie')
    return node
  }

  private assignmentOrExpressionStatement(): ASTNode {
    const line = this.peek().line

    // Check for prefix increment/decrement
    if (this.check('INCREMENT') || this.check('DECREMENT')) {
      const op = this.advance().value as '++' | '--'
      const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei').value
      return {
        type: 'Increment',
        name,
        operator: op,
        prefix: true,
        line,
      }
    }

    // Parse the left side as an expression (could be identifier, member access, etc.)
    const leftExpr = this.expression()

    const operator = this.assignmentOperator()
    if (operator) {
      const value = this.expression()

      // Check what type of assignment this is based on left expression
      if (leftExpr.type === 'Identifier') {
        return {
          type: 'Assignment',
          name: leftExpr.name,
          operator,
          value,
          line,
        }
      } else if (leftExpr.type === 'ArrayAccess') {
        return {
          type: 'ArrayAssignment',
          name: leftExpr.name,
          index: leftExpr.index,
          operator,
          value,
          line,
        }
      } else if (leftExpr.type === 'MemberAccess') {
        return {
          type: 'MemberAssignment',
          object: leftExpr.object,
          member: leftExpr.member,
          operator,
          value,
          line,
        }
      } else if (leftExpr.type === 'PointerMemberAccess') {
        return {
          type: 'MemberAssignment',
          object: { type: 'Dereference', operand: leftExpr.pointer, line },
          member: leftExpr.member,
          operator,
          value,
          line,
        }
      } else if (leftExpr.type === 'Dereference') {
        // Assigning to dereferenced pointer: *ptr = value
        if (leftExpr.operand.type !== 'Identifier') {
          throw new Error('Atribuirea prin * este suportată doar pentru un pointer simplu')
        }
        return {
          type: 'Assignment',
          name: leftExpr.operand.name,
          operator,
          value,
          line,
          dereference: true,
        }
      } else {
        throw new Error('Expresia din stânga nu poate primi o atribuire')
      }
    }

    // If we get here, it was just an expression (like a function call)
    // Return the expression as-is (already wrapped correctly)
    if (leftExpr.type === 'Increment' || leftExpr.type === 'FunctionCall') {
      return leftExpr as ASTNode
    }

    throw new Error('Se așteaptă operator de atribuire (=, +=, -=, *=, /=) sau apel de funcție')
  }

  // Expression parsing with precedence
  private expression(): ExpressionNode {
    return this.or()
  }

  private or(): ExpressionNode {
    let left = this.and()

    while (this.check('OR')) {
      const operator = this.advance().value
      const right = this.and()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private and(): ExpressionNode {
    let left = this.equality()

    while (this.check('AND')) {
      const operator = this.advance().value
      const right = this.equality()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private equality(): ExpressionNode {
    let left = this.comparison()

    while (this.check('EQ') || this.check('NEQ')) {
      const operator = this.advance().value
      const right = this.comparison()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private comparison(): ExpressionNode {
    let left = this.term()

    while (this.check('LT') || this.check('GT') || this.check('LTE') || this.check('GTE')) {
      const operator = this.advance().value
      const right = this.term()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private term(): ExpressionNode {
    let left = this.factor()

    while (this.check('PLUS') || this.check('MINUS')) {
      const operator = this.advance().value
      const right = this.factor()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private factor(): ExpressionNode {
    let left = this.unary()

    while (this.check('STAR') || this.check('SLASH') || this.check('PERCENT')) {
      const operator = this.advance().value
      const right = this.unary()
      left = {
        type: 'BinaryOp',
        operator,
        left,
        right,
        line: left.line,
      }
    }

    return left
  }

  private unary(): ExpressionNode {
    if (this.check('NOT') || this.check('MINUS')) {
      const operator = this.advance().value
      const operand = this.unary()
      return {
        type: 'UnaryOp',
        operator,
        operand,
        line: operand.line,
      }
    }

    // Dereference operator: *ptr
    if (this.check('STAR')) {
      const line = this.peek().line
      this.advance()
      const operand = this.unary()
      return {
        type: 'Dereference',
        operand,
        line,
      }
    }

    // Address-of operator: &var
    if (this.check('AMPERSAND')) {
      const line = this.peek().line
      this.advance()
      const operand = this.unary()
      return {
        type: 'AddressOf',
        operand,
        line,
      }
    }

    if (this.check('INCREMENT') || this.check('DECREMENT')) {
      const op = this.advance().value as '++' | '--'
      const name = this.consume('IDENTIFIER', 'Se așteaptă numele variabilei').value
      return {
        type: 'Increment',
        name,
        operator: op,
        prefix: true,
        line: this.previous().line,
      }
    }

    // new expression: new Type or new Type[size]
    if (this.check('NEW')) {
      return this.newExpression()
    }

    return this.postfix()
  }

  private newExpression(): NewExpressionNode {
    const line = this.peek().line
    this.advance() // consume 'new'
    
    const allocType = this.parseType()
    
    // Check for array allocation: new int[10]
    let arraySize: ExpressionNode | undefined
    if (this.check('LBRACKET')) {
      this.advance()
      arraySize = this.expression()
      this.consume('RBRACKET', 'Se așteaptă "]" pentru new array')
    }
    
    // Check for constructor arguments: new MyClass(arg1, arg2)
    let args: ExpressionNode[] | undefined
    if (this.check('LPAREN')) {
      this.advance()
      args = []
      if (!this.check('RPAREN')) {
        args.push(this.expression())
        while (this.check('COMMA')) {
          this.advance()
          args.push(this.expression())
        }
      }
      this.consume('RPAREN', 'Se așteaptă ")" după argumentele new')
    }
    
    return {
      type: 'NewExpression',
      allocType,
      arraySize,
      arguments: args,
      line,
    }
  }

  private postfix(): ExpressionNode {
    let expr = this.primary()

    // Handle postfix operators: function calls, member access, array access, increment/decrement
    while (true) {
      if (this.check('LPAREN')) {
        // Function call: expr(args)
        this.advance()
        const args: ExpressionNode[] = []
        if (!this.check('RPAREN')) {
          args.push(this.expression())
          while (this.check('COMMA')) {
            this.advance()
            args.push(this.expression())
          }
        }
        this.consume('RPAREN', 'Se așteaptă ")" după argumentele funcției')
        
        // Convert identifier to function call
        if (expr.type === 'Identifier') {
          expr = {
            type: 'FunctionCall',
            name: expr.name,
            arguments: args,
            line: expr.line,
          }
        } else {
          // Method call on an expression (for chaining)
          throw new Error('Apelul de funcție pe expresie nu este suportat')
        }
      } else if (this.check('DOT')) {
        // Member access: obj.member
        this.advance()
        const member = this.consume('IDENTIFIER', 'Se așteaptă numele membrului').value
        expr = {
          type: 'MemberAccess',
          object: expr,
          member,
          line: expr.line,
        }
      } else if (this.check('ARROW')) {
        // Pointer member access: ptr->member
        this.advance()
        const member = this.consume('IDENTIFIER', 'Se așteaptă numele membrului').value
        expr = {
          type: 'PointerMemberAccess',
          pointer: expr,
          member,
          line: expr.line,
        }
      } else if (this.check('LBRACKET')) {
        // Array access: arr[index]
        this.advance()
        const index = this.expression()
        this.consume('RBRACKET', 'Se așteaptă "]"')
        
        if (expr.type === 'Identifier') {
          expr = {
            type: 'ArrayAccess',
            name: expr.name,
            index,
            line: expr.line,
          }
        } else {
          throw new Error('Accesul la array pe expresie complexă nu este suportat')
        }
      } else if (this.check('INCREMENT') || this.check('DECREMENT')) {
        // Postfix increment/decrement
        const op = this.advance().value as '++' | '--'
        if (expr.type === 'Identifier') {
          expr = {
            type: 'Increment',
            name: expr.name,
            operator: op,
            prefix: false,
            line: expr.line,
          }
        } else {
          throw new Error('Increment/decrement postfix necesită un identificator')
        }
      } else {
        break
      }
    }

    return expr
  }

  private primary(): ExpressionNode {
    const line = this.peek().line

    if (this.check('NUMBER')) {
      const token = this.advance()
      return {
        type: 'NumberLiteral',
        value: parseInt(token.value, 10),
        line,
      }
    }

    if (this.check('STRING')) {
      const token = this.advance()
      return {
        type: 'StringLiteral',
        value: token.value,
        line,
      }
    }

    // Boolean literals
    if (this.check('TRUE')) {
      this.advance()
      return {
        type: 'BoolLiteral',
        value: true,
        line,
      }
    }

    if (this.check('FALSE')) {
      this.advance()
      return {
        type: 'BoolLiteral',
        value: false,
        line,
      }
    }

    // Character literal (single quoted)
    if (this.check('CHAR_LITERAL')) {
      const token = this.advance()
      return {
        type: 'CharLiteral',
        value: token.value,
        line,
      }
    }

    // Null pointers
    if (this.check('NULL') || this.check('NULLPTR')) {
      this.advance()
      return {
        type: 'NullLiteral',
        line,
      }
    }

    // this keyword
    if (this.check('THIS')) {
      this.advance()
      return {
        type: 'This',
        line,
      }
    }

    if (this.check('IDENTIFIER')) {
      const name = this.advance().value
      return {
        type: 'Identifier',
        name,
        line,
      }
    }

    if (this.check('LPAREN')) {
      this.advance()
      const expr = this.expression()
      this.consume('RPAREN', 'Se așteaptă ")"')
      return expr
    }

    throw new Error(`Expresie neașteptată: ${this.peek().value}`)
  }

  // Helper methods
  private peek(): Token {
    return this.tokens[this.current]
  }

  private previous(): Token {
    return this.tokens[this.current - 1]
  }

  private isAtEnd(): boolean {
    return this.peek().type === 'EOF'
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false
    return this.peek().type === type
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++
    return this.previous()
  }

  private consume(type: TokenType, message: string): Token {
    if (this.check(type)) return this.advance()
    throw new Error(`${message} la linia ${this.peek().line}`)
  }
}
