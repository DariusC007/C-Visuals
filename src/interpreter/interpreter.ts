// Tree-walking interpreter for the Bac-level C++ subset.
//
// Every variable, array element and struct member lives in its own Cell. A reference is a
// second name bound to the same Cell and a pointer holds the Cell it points to, so aliasing
// works the same way for locals, parameters and heap memory.
//
// Execution is a chain of generators: each one yields the states the UI steps through.
// Expressions are generators too, because a function call inside one has steps of its own.

import type {
  ASTNode,
  ProgramNode,
  VarDeclNode,
  ArrayDeclNode,
  AssignmentNode,
  AssignmentOperator,
  ArrayAssignmentNode,
  MemberAssignmentNode,
  DeleteNode,
  IfNode,
  ForNode,
  WhileNode,
  DoWhileNode,
  CinNode,
  CoutNode,
  ExpressionNode,
  FunctionCallNode,
  ReturnNode,
  IncrementNode,
  FunctionDeclNode,
  StructDeclNode,
  ClassDeclNode,
  CppType,
} from './parser'

type DisplayValue = number | string

export interface StructInstance {
  typeName: string
  members: Record<string, DisplayValue>
}

// Snapshot emitted at each step. Variables are those visible in the current function.
export interface ExecutionState {
  stepIndex: number
  currentLine: number
  variables: Record<string, DisplayValue>
  arrays: Record<string, DisplayValue[]>
  structs: Record<string, StructInstance>
  pointers: Record<string, { address: number | null; target?: string }>
  callStack: string[]
  output: string
  finished: boolean
  explanation: string
  highlightedVar?: string
  highlightedArray?: { name: string; index: number }
}

export interface InterpreterError {
  message: string
  line: number
}

export interface InputRequest {
  type: 'input'
  target: string
  isArray: boolean
  index?: number
}

interface Cell {
  value: Value
}

interface StructValue {
  typeName: string
  members: Record<string, Cell>
}

interface Pointer {
  target: Cell | Cell[] | null
}

type Value = number | string | StructValue | Pointer

interface Scope {
  variables: Map<string, Cell>
  arrays: Map<string, Cell[]>
}

interface Frame {
  name: string
  scopes: Scope[]
  returnValue?: Value
}

type Signal = 'break' | 'continue' | 'return' | void

type Steps<T> = Generator<ExecutionState | InputRequest, T, DisplayValue | undefined>

const MAX_CALL_DEPTH = 200
const MAX_ARRAY_SIZE = 1000
const FIRST_ADDRESS = 1000

function isPointer(value: Value): value is Pointer {
  return typeof value === 'object' && 'target' in value
}

function isStruct(value: Value): value is StructValue {
  return typeof value === 'object' && 'members' in value
}

function isTruthy(value: Value): boolean {
  if (isPointer(value)) return value.target !== null
  return value !== '\0' && Boolean(value)
}

// Structs are copied on assignment; everything else is immutable or shared on purpose
function copyValue(value: Value): Value {
  if (!isStruct(value)) return value
  const members: Record<string, Cell> = {}
  for (const [name, cell] of Object.entries(value.members)) {
    members[name] = { value: copyValue(cell.value) }
  }
  return { typeName: value.typeName, members }
}

function fail(message: string, line: number): never {
  const error: InterpreterError = { message, line }
  throw error
}

function newScope(): Scope {
  return { variables: new Map(), arrays: new Map() }
}

export class Interpreter {
  private ast: ProgramNode
  private maxSteps: number
  private output = ''
  private stepIndex = 0

  private functions = new Map<string, FunctionDeclNode>()
  private structs = new Map<string, StructDeclNode>()
  private classes = new Map<string, ClassDeclNode>()

  private globals = newScope()
  private frames: Frame[] = [{ name: 'main', scopes: [this.globals] }]

  private heap = new Set<object>()
  private freed = new WeakSet<object>()
  private addresses = new WeakMap<object, number>()
  private nextAddress = FIRST_ADDRESS

  constructor(ast: ProgramNode, maxSteps = 1000) {
    this.ast = ast
    this.maxSteps = maxSteps

    for (const func of ast.functions) this.functions.set(func.name, func)
    for (const struct of ast.structs) this.structs.set(struct.name, struct)
    for (const cls of ast.classes) this.classes.set(cls.name, cls)
  }

  async *execute(): AsyncGenerator<ExecutionState | InputRequest, void, DisplayValue | undefined> {
    if (!this.ast.main) return

    // Only the global scope is active until main() gets its own
    for (const declaration of this.ast.globals) yield* this.executeStatement(declaration)
    this.pushScope()

    yield this.createState(this.ast.main.line, 'Începe execuția programului main()')

    for (const stmt of this.ast.main.body.statements) {
      const signal = yield* this.executeStatement(stmt)
      if (signal === 'break' || signal === 'continue') {
        fail(`${signal} în afara unui ciclu`, stmt.line)
      }
      if (signal === 'return') break
      this.checkStepLimit(stmt.line)
    }

    yield this.createState(0, 'Programul s-a terminat cu succes!', {}, true)
  }

  // Statements

  private *executeStatement(node: ASTNode): Steps<Signal> {
    switch (node.type) {
      case 'VarDecl':
        yield* this.executeVarDecl(node)
        break
      case 'ArrayDecl':
        yield* this.executeArrayDecl(node)
        break
      case 'DeclList':
        for (const declaration of node.declarations) {
          yield* this.executeStatement(declaration)
        }
        break
      case 'Assignment':
        yield* this.executeAssignment(node)
        break
      case 'ArrayAssignment':
        yield* this.executeArrayAssignment(node)
        break
      case 'MemberAssignment':
        yield* this.executeMemberAssignment(node)
        break
      case 'Delete':
        yield* this.executeDelete(node)
        break
      case 'If':
        return yield* this.executeIf(node)
      case 'For':
        return yield* this.executeFor(node)
      case 'While':
        return yield* this.executeWhile(node)
      case 'DoWhile':
        return yield* this.executeDoWhile(node)
      case 'Cin':
        yield* this.executeCin(node)
        break
      case 'Cout':
        yield* this.executeCout(node)
        break
      case 'Increment':
        yield* this.executeIncrement(node)
        break
      case 'Block':
        this.pushScope()
        for (const stmt of node.statements) {
          const signal = yield* this.executeStatement(stmt)
          if (signal) {
            this.popScope()
            return signal
          }
        }
        this.popScope()
        break
      case 'Return':
        yield* this.executeReturn(node)
        return 'return'
      case 'Break':
        yield this.createState(node.line, 'Se iese din buclă cu break')
        return 'break'
      case 'Continue':
        yield this.createState(node.line, 'Se continuă bucla cu continue')
        return 'continue'
      case 'FunctionCall':
        yield* this.callFunction(node)
        break
    }
  }

  private *executeVarDecl(node: VarDeclNode): Steps<void> {
    const type = this.typeToString(node.varType)

    if (node.isReference) {
      if (!node.initializer) fail(`Referința ${node.name} trebuie inițializată`, node.line)
      const cell = yield* this.resolveCell(node.initializer)
      this.currentScope().variables.set(node.name, cell)
      yield this.createState(
        node.line,
        `Declarăm referința ${node.name} de tip ${type} care referă ${this.expressionToString(node.initializer)}`,
        { variable: node.name }
      )
      return
    }

    const value = node.initializer
      ? yield* this.evaluate(node.initializer)
      : this.getDefaultValue(node.varType)
    this.currentScope().variables.set(node.name, { value: copyValue(value) })

    yield this.createState(
      node.line,
      node.initializer
        ? `Declarăm variabila ${node.name} de tip ${type} și o inițializăm cu valoarea ${this.valueToString(value)}`
        : `Declarăm variabila ${node.name} de tip ${type} (valoare implicită: ${this.valueToString(value)})`,
      { variable: node.name }
    )
  }

  private *executeArrayDecl(node: ArrayDeclNode): Steps<void> {
    const size = yield* this.evaluateArraySize(node.size, node.line)
    const cells: Cell[] = []
    let explanation: string

    if (node.initializer) {
      for (const expr of node.initializer) {
        cells.push({ value: copyValue(yield* this.evaluate(expr)) })
      }
      while (cells.length < size) cells.push({ value: this.getDefaultValue(node.varType) })

      const preview = cells.slice(0, 5).map((cell) => this.valueToString(cell.value)).join(', ')
      explanation = `Declarăm array-ul ${node.name}[${size}] și îl inițializăm cu valorile {${preview}${cells.length > 5 ? ', ...' : ''}}`
    } else {
      cells.push(...this.newArray(size, node.varType))
      explanation = `Declarăm array-ul ${node.name}[${size}] de tip ${this.typeToString(node.varType)} (inițializat cu ${this.valueToString(cells[0].value)})`
    }

    this.currentScope().arrays.set(node.name, cells)
    yield this.createState(node.line, explanation, { array: { name: node.name, index: -1 } })
  }

  private *executeAssignment(node: AssignmentNode): Steps<void> {
    const operand = yield* this.evaluate(node.value)
    const variable = this.lookupVariable(node.name, node.line)
    const cell = node.dereference ? this.dereference(variable.value, node.line) : variable
    const name = node.dereference ? `*${node.name}` : node.name

    const explanation = this.assign(cell, node.operator, operand, name, node.line)
    yield this.createState(node.line, explanation, { variable: node.name })
  }

  private *executeArrayAssignment(node: ArrayAssignmentNode): Steps<void> {
    const index = yield* this.evaluate(node.index)
    const cell = this.lookupElement(node.name, index, node.line)
    const operand = yield* this.evaluate(node.value)

    const explanation = this.assign(cell, node.operator, operand, `${node.name}[${index}]`, node.line)
    yield this.createState(node.line, explanation, {
      array: { name: node.name, index: index as number },
    })
  }

  private *executeMemberAssignment(node: MemberAssignmentNode): Steps<void> {
    const operand = yield* this.evaluate(node.value)
    const object = yield* this.evaluate(node.object)
    const cell = this.lookupMember(object, node.member, node.line)

    // ptr->member is parsed as a member of (*ptr)
    const viaPointer = node.object.type === 'Dereference'
    const base = node.object.type === 'Dereference' ? node.object.operand : node.object
    const baseName = base.type === 'Identifier' ? base.name : this.expressionToString(base)
    const name = `${baseName}${viaPointer ? '->' : '.'}${node.member}`

    const explanation = this.assign(cell, node.operator, operand, name, node.line)
    yield this.createState(node.line, explanation, { variable: baseName })
  }

  // Writes to a cell and returns the explanation shown to the user
  private assign(
    cell: Cell,
    operator: AssignmentOperator,
    operand: Value,
    name: string,
    line: number
  ): string {
    if (operator === '=') {
      cell.value = copyValue(operand)
      return `Atribuim ${name} = ${this.valueToString(cell.value)}`
    }

    const previous = cell.value
    cell.value = this.evaluateBinaryOp(operator[0], previous, operand, line)
    return `${name} ${operator} ${this.valueToString(operand)} → ${name} devine ${this.valueToString(cell.value)} (era ${this.valueToString(previous)})`
  }

  private *executeDelete(node: DeleteNode): Steps<void> {
    const pointer = yield* this.evaluate(node.operand)
    if (!isPointer(pointer)) fail('delete poate fi folosit doar cu pointeri', node.line)

    const { target } = pointer
    if (target === null) {
      yield this.createState(node.line, 'delete pe nullptr nu are niciun efect')
      return
    }
    if (this.freed.has(target)) fail('Memoria a fost deja eliberată cu delete', node.line)
    if (!this.heap.has(target)) {
      fail('delete poate elibera doar memorie alocată cu new', node.line)
    }

    this.heap.delete(target)
    this.freed.add(target)
    yield this.createState(node.line, `Eliberăm memoria de la adresa ${this.valueToString(pointer)}`)
  }

  private *executeIf(node: IfNode): Steps<Signal> {
    const condition = isTruthy(yield* this.evaluate(node.condition))
    const text = this.expressionToString(node.condition)

    if (condition) {
      yield this.createState(node.line, `Evaluăm condiția: ${text} → adevărat, intrăm în ramura if`)
      return yield* this.executeStatement(node.thenBranch)
    }
    if (node.elseBranch) {
      yield this.createState(node.line, `Evaluăm condiția: ${text} → fals, intrăm în ramura else`)
      return yield* this.executeStatement(node.elseBranch)
    }
    yield this.createState(node.line, `Evaluăm condiția: ${text} → fals, sărim peste if`)
  }

  private *executeFor(node: ForNode): Steps<Signal> {
    this.pushScope()
    if (node.init) yield* this.executeStatement(node.init)

    for (let iteration = 1; ; iteration++) {
      if (iteration > this.maxSteps) {
        fail(
          `Bucla for a depășit limita de ${this.maxSteps} iterații. Verifică condiția de oprire.`,
          node.line
        )
      }

      if (node.condition) {
        const condition = isTruthy(yield* this.evaluate(node.condition))
        const text = this.expressionToString(node.condition)
        if (!condition) {
          yield this.createState(node.line, `Verificăm condiția for: ${text} → fals, ieșim din buclă`)
          break
        }
        yield this.createState(
          node.line,
          `Verificăm condiția for: ${text} → adevărat, continuăm iterația ${iteration}`
        )
      }

      const signal = yield* this.executeStatement(node.body)
      if (signal === 'break') break
      if (signal === 'return') {
        this.popScope()
        return signal
      }

      if (node.update) yield* this.executeStatement(node.update)
    }

    this.popScope()
  }

  private *executeWhile(node: WhileNode): Steps<Signal> {
    for (let iteration = 1; ; iteration++) {
      if (iteration > this.maxSteps) {
        fail(
          `Bucla while a depășit limita de ${this.maxSteps} iterații. Verifică condiția de oprire.`,
          node.line
        )
      }

      const condition = isTruthy(yield* this.evaluate(node.condition))
      const text = this.expressionToString(node.condition)
      if (!condition) {
        yield this.createState(node.line, `Verificăm condiția while: ${text} → fals, ieșim din buclă`)
        break
      }
      yield this.createState(
        node.line,
        `Verificăm condiția while: ${text} → adevărat, continuăm iterația ${iteration}`
      )

      const signal = yield* this.executeStatement(node.body)
      if (signal === 'break') break
      if (signal === 'return') return signal
    }
  }

  private *executeDoWhile(node: DoWhileNode): Steps<Signal> {
    for (let iteration = 1; ; iteration++) {
      if (iteration > this.maxSteps) {
        fail(
          `Bucla do-while a depășit limita de ${this.maxSteps} iterații. Verifică condiția de oprire.`,
          node.line
        )
      }

      const signal = yield* this.executeStatement(node.body)
      if (signal === 'break') break
      if (signal === 'return') return signal

      const condition = isTruthy(yield* this.evaluate(node.condition))
      yield this.createState(
        node.line,
        `do-while: verificăm condiția (${this.expressionToString(node.condition)} = ${condition ? 'adevărat' : 'fals'})`
      )
      if (!condition) break
    }
  }

  private *executeCin(node: CinNode): Steps<void> {
    for (const target of node.targets) {
      if (typeof target !== 'string' && 'type' in target) {
        fail('cin >> pentru membrii de struct/class nu este încă suportat', node.line)
      }

      const name = typeof target === 'string' ? target : target.name
      const index =
        typeof target === 'string' ? undefined : ((yield* this.evaluate(target.index)) as number)
      const cell =
        index === undefined
          ? this.lookupVariable(name, node.line)
          : this.lookupElement(name, index, node.line)

      const value = yield { type: 'input', target: name, isArray: index !== undefined, index }
      if (value === undefined) fail('Așteptăm input de la utilizator', node.line)
      cell.value = value

      if (index === undefined) {
        yield this.createState(node.line, `Citim de la tastatură: ${name} = ${value}`, {
          variable: name,
        })
      } else {
        yield this.createState(node.line, `Citim de la tastatură: ${name}[${index}] = ${value}`, {
          array: { name, index },
        })
      }
    }
  }

  private *executeCout(node: CoutNode): Steps<void> {
    const parts: string[] = []

    for (const expr of node.expressions) {
      if (expr === 'endl') {
        this.output += '\n'
        parts.push('\\n')
      } else {
        const text = String(this.toDisplay(yield* this.evaluate(expr)))
        this.output += text
        parts.push(`"${text}"`)
      }
    }

    yield this.createState(node.line, `Afișăm: ${parts.join(' ')}`)
  }

  private *executeIncrement(node: IncrementNode): Steps<void> {
    const { previous, current } = this.increment(node)
    const verb = node.operator === '++' ? 'Incrementăm' : 'Decrementăm'
    yield this.createState(
      node.line,
      `${verb} ${node.name}${node.operator} → ${node.name} devine ${current} (era ${previous})`,
      { variable: node.name }
    )
  }

  private *executeReturn(node: ReturnNode): Steps<void> {
    const frame = this.currentFrame()
    const effect = this.frames.length === 1 ? 'programul se termină' : `ieșim din ${frame.name}()`

    if (!node.value) {
      yield this.createState(node.line, `return - ${effect}`)
      return
    }

    const value = copyValue(yield* this.evaluate(node.value))
    frame.returnValue = value
    yield this.createState(node.line, `return ${this.valueToString(value)} - ${effect}`)
  }

  private *callFunction(node: FunctionCallNode): Steps<Value | undefined> {
    const func = this.functions.get(node.name)
    if (!func) fail(`Funcția ${node.name} nu este definită`, node.line)
    if (node.arguments.length !== func.parameters.length) {
      fail(
        `Funcția ${node.name} are ${func.parameters.length} parametri, dar a primit ${node.arguments.length}`,
        node.line
      )
    }
    if (this.frames.length > MAX_CALL_DEPTH) {
      fail(`Recursivitate prea adâncă în ${node.name}(). Verifică condiția de oprire.`, node.line)
    }
    this.checkStepLimit(node.line)

    // Arguments are evaluated in the caller's frame, before the new one is pushed
    const scope = newScope()
    const shown: string[] = []
    for (const [i, param] of func.parameters.entries()) {
      const arg = node.arguments[i]
      if (param.isReference) {
        const cell = yield* this.resolveCell(arg)
        scope.variables.set(param.name, cell)
        shown.push(this.valueToString(cell.value))
        continue
      }

      const value = yield* this.evaluate(arg)
      shown.push(this.valueToString(value))
      if (param.isArray) {
        if (!isPointer(value) || !Array.isArray(value.target)) {
          fail(`Parametrul ${param.name} al funcției ${node.name} trebuie să fie un array`, node.line)
        }
        scope.arrays.set(param.name, value.target)
      } else {
        scope.variables.set(param.name, { value: copyValue(value) })
      }
    }

    const frame: Frame = { name: node.name, scopes: [this.globals, scope] }
    this.frames.push(frame)
    yield this.createState(node.line, `Apelăm funcția ${node.name}(${shown.join(', ')})`)

    for (const stmt of func.body.statements) {
      const signal = yield* this.executeStatement(stmt)
      if (signal === 'break' || signal === 'continue') {
        fail(`${signal} în afara unui ciclu`, stmt.line)
      }
      if (signal === 'return') break
    }

    this.frames.pop()
    const { returnValue } = frame
    yield this.createState(
      node.line,
      `Funcția ${node.name} s-a terminat${returnValue !== undefined ? ` și returnează ${this.valueToString(returnValue)}` : ''}`
    )
    return returnValue
  }

  // Expressions

  private *evaluate(node: ExpressionNode): Steps<Value> {
    switch (node.type) {
      case 'NumberLiteral':
      case 'StringLiteral':
      case 'CharLiteral':
        return node.value

      case 'BoolLiteral':
        return node.value ? 1 : 0

      case 'NullLiteral':
        return { target: null }

      case 'This':
        return fail('"this" nu este suportat în acest context', node.line)

      case 'Identifier': {
        // An array used as a value decays to a pointer
        const array = this.findArray(node.name)
        return array ? { target: array } : this.lookupVariable(node.name, node.line).value
      }

      case 'ArrayAccess':
      case 'MemberAccess':
      case 'PointerMemberAccess':
      case 'Dereference':
        return (yield* this.resolveCell(node)).value

      case 'BinaryOp': {
        const left = yield* this.evaluate(node.left)
        if (node.operator === '&&' && !isTruthy(left)) return 0
        if (node.operator === '||' && isTruthy(left)) return 1
        const right = yield* this.evaluate(node.right)
        if (node.operator === '&&' || node.operator === '||') return isTruthy(right) ? 1 : 0
        return this.evaluateBinaryOp(node.operator, left, right, node.line)
      }

      case 'UnaryOp': {
        const operand = yield* this.evaluate(node.operand)
        if (node.operator === '!') return isTruthy(operand) ? 0 : 1
        if (typeof operand !== 'number') {
          fail('Operatorul - unary poate fi folosit doar cu numere', node.line)
        }
        return -operand
      }

      case 'Increment': {
        const { previous, current } = this.increment(node)
        return node.prefix ? current : previous
      }

      case 'AddressOf':
        return { target: yield* this.resolveCell(node.operand) }

      case 'NewExpression': {
        let target: Cell | Cell[]
        if (node.arraySize) {
          const size = yield* this.evaluateArraySize(node.arraySize, node.line)
          target = this.newArray(size, node.allocType)
        } else {
          const initial = this.getDefaultValue(node.allocType)
          const args = node.arguments ?? []
          if (args.length > 1 || (args.length === 1 && isStruct(initial))) {
            fail('Constructorii cu parametri nu sunt suportați', node.line)
          }
          target = { value: args.length === 1 ? yield* this.evaluate(args[0]) : initial }
        }
        this.heap.add(target)
        return { target }
      }

      case 'FunctionCall': {
        const value = yield* this.callFunction(node)
        if (value === undefined) fail(`Funcția ${node.name} nu returnează o valoare`, node.line)
        return value
      }
    }
  }

  // Finds the memory cell an expression refers to
  private *resolveCell(node: ExpressionNode): Steps<Cell> {
    switch (node.type) {
      case 'Identifier':
        return this.lookupVariable(node.name, node.line)
      case 'ArrayAccess':
        return this.lookupElement(node.name, yield* this.evaluate(node.index), node.line)
      case 'MemberAccess':
        return this.lookupMember(yield* this.evaluate(node.object), node.member, node.line)
      case 'PointerMemberAccess': {
        const pointer = yield* this.evaluate(node.pointer)
        return this.lookupMember(this.dereference(pointer, node.line).value, node.member, node.line)
      }
      case 'Dereference':
        return this.dereference(yield* this.evaluate(node.operand), node.line)
      default:
        return fail('Referințele și operatorul & au nevoie de o variabilă', node.line)
    }
  }

  private increment(node: IncrementNode): { previous: number; current: number } {
    const cell = this.lookupVariable(node.name, node.line)
    const previous = cell.value
    if (typeof previous !== 'number') {
      fail(`Operatorul ${node.operator} poate fi folosit doar cu numere`, node.line)
    }
    const current = node.operator === '++' ? previous + 1 : previous - 1
    cell.value = current
    return { previous, current }
  }

  private evaluateBinaryOp(operator: string, left: Value, right: Value, line: number): Value {
    if (typeof left === 'number' && typeof right === 'number') {
      switch (operator) {
        case '+':
          return left + right
        case '-':
          return left - right
        case '*':
          return left * right
        case '/':
          if (right === 0) fail('Împărțire la zero!', line)
          return Math.trunc(left / right)
        case '%':
          if (right === 0) fail('Modulo la zero!', line)
          return left % right
      }
    }

    if (operator === '+' && !isObject(left) && !isObject(right)) {
      return String(left) + String(right)
    }

    if (isPointer(left) && isPointer(right)) {
      if (operator === '==') return left.target === right.target ? 1 : 0
      if (operator === '!=') return left.target !== right.target ? 1 : 0
    }

    if (
      (typeof left === 'number' && typeof right === 'number') ||
      (typeof left === 'string' && typeof right === 'string')
    ) {
      switch (operator) {
        case '<':
          return left < right ? 1 : 0
        case '>':
          return left > right ? 1 : 0
        case '<=':
          return left <= right ? 1 : 0
        case '>=':
          return left >= right ? 1 : 0
        case '==':
          return left === right ? 1 : 0
        case '!=':
          return left !== right ? 1 : 0
      }
    }

    return fail(`Operație invalidă: ${typeof left} ${operator} ${typeof right}`, line)
  }

  // Memory

  private currentFrame(): Frame {
    return this.frames[this.frames.length - 1]
  }

  private currentScope(): Scope {
    const { scopes } = this.currentFrame()
    return scopes[scopes.length - 1]
  }

  private pushScope(): void {
    this.currentFrame().scopes.push(newScope())
  }

  private popScope(): void {
    this.currentFrame().scopes.pop()
  }

  // The innermost scope that declares the name wins, whether as a variable or as an array
  private findScope(name: string): Scope | undefined {
    const { scopes } = this.currentFrame()
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (scopes[i].variables.has(name) || scopes[i].arrays.has(name)) return scopes[i]
    }
    return undefined
  }

  private lookupVariable(name: string, line: number): Cell {
    return (
      this.findScope(name)?.variables.get(name) ??
      fail(`Variabila ${name} nu a fost declarată`, line)
    )
  }

  private findArray(name: string): Cell[] | undefined {
    return this.findScope(name)?.arrays.get(name)
  }

  private lookupElement(name: string, index: Value, line: number): Cell {
    let array = this.findArray(name)
    if (!array) {
      const value = this.findScope(name)?.variables.get(name)?.value
      if (value !== undefined && isPointer(value) && Array.isArray(value.target)) {
        this.checkNotFreed(value.target, line)
        array = value.target
      }
    }
    if (!array) fail(`Array-ul ${name} nu a fost declarat`, line)
    if (typeof index !== 'number' || index < 0 || index >= array.length) {
      fail(
        `Index ${this.valueToString(index)} în afara limitelor array-ului ${name}[${array.length}]`,
        line
      )
    }
    return array[index]
  }

  private lookupMember(object: Value, member: string, line: number): Cell {
    if (!isStruct(object)) fail('Acces la membru pe non-struct/class', line)
    return object.members[member] ?? fail(`Membrul ${member} nu există în ${object.typeName}`, line)
  }

  private dereference(pointer: Value, line: number): Cell {
    if (!isPointer(pointer)) {
      fail('Operatorii * și -> pot fi folosiți doar cu pointeri', line)
    }
    if (pointer.target === null) fail('Dereferențiere de pointer null!', line)
    this.checkNotFreed(pointer.target, line)
    return Array.isArray(pointer.target) ? pointer.target[0] : pointer.target
  }

  private checkNotFreed(target: Cell | Cell[], line: number): void {
    if (this.freed.has(target)) fail('Acces la memorie eliberată cu delete', line)
  }

  private *evaluateArraySize(node: ExpressionNode, line: number): Steps<number> {
    const size = yield* this.evaluate(node)
    if (typeof size !== 'number' || size <= 0 || size > MAX_ARRAY_SIZE) {
      fail(
        `Dimensiunea array-ului trebuie să fie între 1 și ${MAX_ARRAY_SIZE} (ai dat ${this.valueToString(size)})`,
        line
      )
    }
    return size
  }

  private newArray(size: number, type: CppType): Cell[] {
    return Array.from({ length: size }, () => ({ value: this.getDefaultValue(type) }))
  }

  private getDefaultValue(type: CppType): Value {
    if (typeof type === 'string') {
      if (type === 'string') return ''
      if (type === 'char') return '\0'
      return 0
    }
    if ('pointer' in type) return { target: null }
    if ('struct' in type) return this.createStruct(type.struct)
    if ('class' in type) return this.createStruct(type.class)
    return 0
  }

  private createStruct(typeName: string): StructValue {
    const cls = this.classes.get(typeName)
    if (cls?.constructor) {
      fail(`Constructorul clasei ${typeName} nu este suportat`, cls.line)
    }
    const declared = cls
      ? [...cls.publicMembers, ...cls.privateMembers]
      : (this.structs.get(typeName)?.members ?? [])

    const members: Record<string, Cell> = {}
    for (const member of declared) {
      members[member.name] = { value: this.getDefaultValue(member.memberType) }
    }
    return { typeName, members }
  }

  private checkStepLimit(line: number): void {
    if (this.stepIndex >= this.maxSteps) {
      fail(`Limita de ${this.maxSteps} pași a fost depășită. Posibilă buclă infinită.`, line)
    }
  }

  // Display

  private addressOf(target: object): number {
    let address = this.addresses.get(target)
    if (address === undefined) {
      address = this.nextAddress++
      this.addresses.set(target, address)
    }
    return address
  }

  private toDisplay(value: Value): DisplayValue {
    if (isPointer(value)) {
      return value.target === null ? 'nullptr' : `0x${this.addressOf(value.target).toString(16)}`
    }
    if (isStruct(value)) return `${value.typeName}{...}`
    return value
  }

  private valueToString(value: Value): string {
    return typeof value === 'string' ? `"${value}"` : String(this.toDisplay(value))
  }

  private typeToString(type: CppType): string {
    if (typeof type === 'string') return type
    if ('pointer' in type) return this.typeToString(type.pointer) + '*'
    if ('reference' in type) return this.typeToString(type.reference) + '&'
    return 'struct' in type ? type.struct : type.class
  }

  // Runs after the expression was evaluated, so it only reads memory and never re-executes it
  private expressionToString(node: ExpressionNode): string {
    switch (node.type) {
      case 'NumberLiteral':
      case 'BoolLiteral':
        return String(node.value)
      case 'StringLiteral':
        return `"${node.value}"`
      case 'CharLiteral':
        return `'${node.value}'`
      case 'NullLiteral':
        return 'nullptr'
      case 'Identifier': {
        const cell = this.findScope(node.name)?.variables.get(node.name)
        return cell ? `${node.name}(=${this.toDisplay(cell.value)})` : node.name
      }
      case 'ArrayAccess': {
        const index = this.peekIndex(node.index)
        if (index === undefined) return `${node.name}[${this.expressionToString(node.index)}]`
        const cell = this.findArray(node.name)?.[index]
        return `${node.name}[${index}](=${cell ? this.toDisplay(cell.value) : '?'})`
      }
      case 'BinaryOp':
        return `${this.expressionToString(node.left)} ${node.operator} ${this.expressionToString(node.right)}`
      case 'UnaryOp':
        return `${node.operator}${this.expressionToString(node.operand)}`
      case 'Increment':
        return node.prefix ? `${node.operator}${node.name}` : `${node.name}${node.operator}`
      case 'FunctionCall':
        return `${node.name}(${node.arguments.map((arg) => this.expressionToString(arg)).join(', ')})`
      case 'MemberAccess':
        return `${this.expressionToString(node.object)}.${node.member}`
      case 'PointerMemberAccess':
        return `${this.expressionToString(node.pointer)}->${node.member}`
      case 'Dereference':
        return `*${this.expressionToString(node.operand)}`
      case 'AddressOf':
        return `&${this.expressionToString(node.operand)}`
      default:
        return '?'
    }
  }

  // Value of a simple index expression, or undefined if computing it could have side effects
  private peekIndex(node: ExpressionNode): number | undefined {
    if (node.type === 'NumberLiteral') return node.value
    if (node.type === 'Identifier') {
      const value = this.findScope(node.name)?.variables.get(node.name)?.value
      return typeof value === 'number' ? value : undefined
    }
    if (node.type === 'BinaryOp' && ['+', '-', '*'].includes(node.operator)) {
      const left = this.peekIndex(node.left)
      const right = this.peekIndex(node.right)
      if (left === undefined || right === undefined) return undefined
      return this.evaluateBinaryOp(node.operator, left, right, node.line) as number
    }
    return undefined
  }

  private createState(
    line: number,
    explanation: string,
    highlight: { variable?: string; array?: { name: string; index: number } } = {},
    finished = false
  ): ExecutionState {
    this.stepIndex++

    const variables: ExecutionState['variables'] = {}
    const arrays: ExecutionState['arrays'] = {}
    const structs: ExecutionState['structs'] = {}
    const pointers: ExecutionState['pointers'] = {}

    // Inner scopes come last, so they overwrite the names they shadow
    for (const scope of this.currentFrame().scopes) {
      for (const [name, { value }] of scope.variables) {
        delete arrays[name]
        delete structs[name]
        delete pointers[name]
        variables[name] = this.toDisplay(value)

        if (isStruct(value)) {
          const members: Record<string, DisplayValue> = {}
          for (const [member, cell] of Object.entries(value.members)) {
            members[member] = this.toDisplay(cell.value)
          }
          structs[name] = { typeName: value.typeName, members }
        } else if (isPointer(value)) {
          const address = value.target === null ? null : this.addressOf(value.target)
          pointers[name] = { address, target: address === null ? undefined : `mem[${address}]` }
        }
      }
      for (const [name, cells] of scope.arrays) {
        delete variables[name]
        delete structs[name]
        delete pointers[name]
        arrays[name] = cells.map((cell) => this.toDisplay(cell.value))
      }
    }

    return {
      stepIndex: this.stepIndex,
      currentLine: line,
      variables,
      arrays,
      structs,
      pointers,
      callStack: this.frames.slice(1).map((frame) => frame.name),
      output: this.output,
      finished,
      explanation,
      highlightedVar: highlight.variable,
      highlightedArray: highlight.array,
    }
  }
}

function isObject(value: Value): value is StructValue | Pointer {
  return typeof value === 'object'
}
