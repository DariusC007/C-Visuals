// C++ Interpreter for Bac-level subset
// Executes AST step by step, emitting execution states

import type {
  ASTNode,
  ProgramNode,
  VarDeclNode,
  ArrayDeclNode,
  AssignmentNode,
  ArrayAssignmentNode,
  IfNode,
  ForNode,
  WhileNode,
  DoWhileNode,
  CinNode,
  CoutNode,
  ExpressionNode,
  ReturnNode,
  IncrementNode,
  FunctionDeclNode,
  StructDeclNode,
  ClassDeclNode,
  CppType,
  MemberAssignmentNode,
  BlockNode,
} from './parser'

// Struct/class instance
export interface StructInstance {
  typeName: string
  members: Record<string, Value>
}

// Pointer representation
export interface Pointer {
  isPointer: true
  address: number | null  // null for nullptr
  targetType: CppType
}

// Reference representation
export interface Reference {
  isReference: true
  targetName: string      // Name of variable being referenced
  targetIndex?: number    // If referencing array element
}

// Execution state that gets emitted at each step
export interface ExecutionState {
  stepIndex: number
  currentLine: number
  variables: Record<string, number | string>
  arrays: Record<string, (number | string)[]>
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

type Value = number | string | StructInstance | Pointer | Reference

// Function scope for call stack
interface FunctionScope {
  name: string
  returnValue?: Value
  variables: Map<string, Value>
  arrays: Map<string, Value[]>
}

export class Interpreter {
  private ast: ProgramNode
  private variables: Map<string, Value> = new Map()
  private arrays: Map<string, Value[]> = new Map()
  private arrayTypes: Map<string, CppType> = new Map()
  private output = ''
  private stepIndex = 0
  private maxSteps: number
  private loopCounts: Map<string, number> = new Map()
  private inputQueue: Value[] = []
  
  // New: function/struct/class support
  private functions: Map<string, FunctionDeclNode> = new Map()
  private structs: Map<string, StructDeclNode> = new Map()
  private classes: Map<string, ClassDeclNode> = new Map()
  private callStack: FunctionScope[] = []
  private pointerMemory: Map<number, Value> = new Map()  // Simulated heap memory
  private nextAddress = 1000  // Next available memory address
  private references: Map<string, { targetName: string; targetIndex?: number }> = new Map()

  constructor(ast: ProgramNode, maxSteps = 1000) {
    this.ast = ast
    this.maxSteps = maxSteps
    
    // Register all functions
    for (const func of ast.functions) {
      this.functions.set(func.name, func)
    }
    
    // Register all structs
    for (const struct of ast.structs) {
      this.structs.set(struct.name, struct)
    }
    
    // Register all classes
    for (const cls of ast.classes) {
      this.classes.set(cls.name, cls)
    }
  }

  provideInput(value: Value): void {
    this.inputQueue.push(value)
  }

  // Generator that yields execution states
  async *execute(): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    // Check for main function
    if (!this.ast.main) {
      return
    }

    yield this.createState(this.ast.main.line, 'Începe execuția programului main()')

    const statements = this.ast.main.body.statements
    for (const stmt of statements) {
      const result = yield* this.executeStatement(stmt)
      
      // Check for break/continue signals (shouldn't happen at top level)
      if (result === 'break' || result === 'continue') {
        throw {
          message: `${result} în afara unui ciclu`,
          line: (stmt as { line?: number }).line || 1,
        } as InterpreterError
      }
      
      // Check for return
      if (result === 'return') {
        break
      }
      
      if (this.stepIndex >= this.maxSteps) {
        throw {
          message: `Limita de ${this.maxSteps} pași a fost depășită. Posibilă buclă infinită.`,
          line: (stmt as { line?: number }).line || 1,
        } as InterpreterError
      }
    }

    yield this.createState(0, 'Programul s-a terminat cu succes!', true)
  }

  private async *executeStatement(
    node: ASTNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    switch (node.type) {
      case 'VarDecl':
        yield* this.executeVarDecl(node)
        break
      case 'ArrayDecl':
        yield* this.executeArrayDecl(node)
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
        for (const stmt of node.statements) {
          const result = yield* this.executeStatement(stmt)
          if (result === 'break' || result === 'continue' || result === 'return') {
            return result
          }
        }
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
        yield* this.executeFunctionCall(node)
        break
    }
  }

  // Execute member assignment (obj.member = value or ptr->member = value)
  private async *executeMemberAssignment(
    node: MemberAssignmentNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    const newValue = this.evaluateExpression(node.value)
    
    // Get the object
    let objName: string
    if (node.object.type === 'Identifier') {
      objName = node.object.name
    } else if (node.object.type === 'Dereference' && node.object.operand.type === 'Identifier') {
      // ptr->member becomes (*ptr).member
      objName = node.object.operand.name
    } else {
      throw {
        message: 'Acces la membru pe expresie complexă nu este suportat',
        line: node.line,
      } as InterpreterError
    }
    
    const obj = this.variables.get(objName) as StructInstance | undefined
    if (!obj || typeof obj !== 'object' || !('typeName' in obj)) {
      throw {
        message: `${objName} nu este o instanță de struct/class`,
        line: node.line,
      } as InterpreterError
    }
    
    let finalValue: Value = newValue
    if (node.operator !== '=') {
      const currentValue = obj.members[node.member] as number
      if (node.operator === '+=') {
        finalValue = currentValue + (newValue as number)
      } else if (node.operator === '-=') {
        finalValue = currentValue - (newValue as number)
      }
    }
    
    obj.members[node.member] = finalValue
    yield this.createState(node.line, `Atribuim ${objName}.${node.member} = ${finalValue}`, false, objName)
  }

  // Execute do-while loop
  private async *executeDoWhile(
    node: DoWhileNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    const loopKey = `dowhile_${node.line}`
    let iteration = 0
    const maxIterations = 10000

    do {
      iteration++
      this.loopCounts.set(loopKey, iteration)

      if (iteration > maxIterations) {
        throw {
          message: 'Buclă infinită detectată în do-while',
          line: node.line,
        } as InterpreterError
      }

      // Execute body
      const result = yield* this.executeBlockOrStatement(node.body)
      if (result === 'break') break
      if (result === 'return') return result
      // continue just moves to condition check

      // Check condition
      const conditionValue = this.evaluateExpression(node.condition)
      yield this.createState(
        node.line,
        `do-while: verificăm condiția (${this.expressionToString(node.condition)} = ${conditionValue ? 'adevărat' : 'fals'})`
      )

      if (!conditionValue) break
    } while (true)
  }

  // Execute function call
  private async *executeFunctionCall(
    node: { type: 'FunctionCall'; name: string; arguments: ExpressionNode[]; line: number }
  ): AsyncGenerator<ExecutionState | InputRequest, Value | undefined, Value | undefined> {
    const func = this.functions.get(node.name)
    if (!func) {
      throw {
        message: `Funcția ${node.name} nu este definită`,
        line: node.line,
      } as InterpreterError
    }

    // Evaluate arguments
    const args: Value[] = node.arguments.map(arg => this.evaluateExpression(arg))
    
    // Create new scope
    const scope: FunctionScope = {
      name: node.name,
      variables: new Map(),
      arrays: new Map(),
    }
    
    // Bind parameters to arguments
    for (let i = 0; i < func.parameters.length; i++) {
      const param = func.parameters[i]
      const arg = args[i] ?? (this.getDefaultValue(param.paramType))
      
      if (param.isReference) {
        // Reference: store reference to original variable
        const originalArg = node.arguments[i]
        if (originalArg.type === 'Identifier') {
          this.references.set(param.name, { targetName: originalArg.name })
        }
      }
      
      scope.variables.set(param.name, arg)
    }
    
    // Push scope
    this.callStack.push(scope)
    yield this.createState(node.line, `Apelăm funcția ${node.name}(${args.join(', ')})`)
    
    // Execute function body
    for (const stmt of func.body.statements) {
      const result = yield* this.executeStatement(stmt)
      if (result === 'return') {
        break
      }
    }
    
    // Pop scope and get return value
    const returnValue = scope.returnValue
    this.callStack.pop()
    
    // Clean up references
    for (const param of func.parameters) {
      if (param.isReference) {
        this.references.delete(param.name)
      }
    }
    
    yield this.createState(node.line, `Funcția ${node.name} s-a terminat${returnValue !== undefined ? ` și returnează ${returnValue}` : ''}`)
    
    return returnValue
  }

  // Helper to execute block or single statement
  private async *executeBlockOrStatement(
    node: BlockNode | ASTNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    if (node.type === 'Block') {
      for (const stmt of node.statements) {
        const result = yield* this.executeStatement(stmt)
        if (result === 'break' || result === 'continue' || result === 'return') {
          return result
        }
      }
    } else {
      return yield* this.executeStatement(node)
    }
  }

  // Get default value for a type
  private getDefaultValue(type: CppType): Value {
    if (typeof type === 'string') {
      if (type === 'string') return ''
      if (type === 'bool') return 0
      if (type === 'char') return '\0'
      return 0
    }
    if ('pointer' in type) return { isPointer: true, address: null, targetType: type.pointer } as Pointer
    if ('struct' in type || 'class' in type) {
      const typeName = 'struct' in type ? type.struct : type.class
      return this.createStructInstance(typeName)
    }
    return 0
  }

  // Create a struct/class instance
  private createStructInstance(typeName: string): StructInstance {
    const struct = this.structs.get(typeName) || this.classes.get(typeName)
    if (!struct) {
      return { typeName, members: {} }
    }
    
    const members: Record<string, Value> = {}
    if ('members' in struct) {
      // Struct
      for (const member of struct.members) {
        members[member.name] = this.getDefaultValue(member.memberType)
      }
    } else {
      // Class - combine public and private members
      for (const member of [...struct.publicMembers, ...struct.privateMembers]) {
        members[member.name] = this.getDefaultValue(member.memberType)
      }
    }
    
    return { typeName, members }
  }

  private async *executeVarDecl(
    node: VarDeclNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    let value: Value
    let explanation: string
    
    // Format type for display
    const typeStr = this.typeToString(node.varType)

    if (node.initializer) {
      value = this.evaluateExpression(node.initializer)
      
      // Handle reference initialization
      if (node.isReference && node.initializer.type === 'Identifier') {
        this.references.set(node.name, { targetName: node.initializer.name })
        explanation = `Declarăm referința ${node.name} de tip ${typeStr}& care referă ${node.initializer.name}`
      } else {
        explanation = `Declarăm variabila ${node.name} de tip ${typeStr} și o inițializăm cu valoarea ${this.valueToString(value)}`
      }
    } else {
      value = this.getDefaultValue(node.varType)
      explanation = `Declarăm variabila ${node.name} de tip ${typeStr} (valoare implicită: ${this.valueToString(value)})`
    }

    this.variables.set(node.name, value)
    yield this.createState(node.line, explanation, false, node.name)
  }
  
  // Convert type to string for display
  private typeToString(type: CppType): string {
    if (typeof type === 'string') return type
    if ('pointer' in type) return this.typeToString(type.pointer) + '*'
    if ('reference' in type) return this.typeToString(type.reference) + '&'
    if ('struct' in type) return type.struct
    if ('class' in type) return type.class
    return 'unknown'
  }
  
  // Convert value to string for display
  private valueToString(value: Value): string {
    if (value === null || value === undefined) return 'null'
    if (typeof value === 'string') return value === '' ? '""' : `"${value}"`
    if (typeof value === 'number') return String(value)
    if (typeof value === 'object') {
      if ('isPointer' in value) {
        return value.address === null ? 'nullptr' : `0x${value.address.toString(16)}`
      }
      if ('isReference' in value) {
        return `&${value.targetName}`
      }
      if ('typeName' in value) {
        return `${value.typeName}{...}`
      }
    }
    return String(value)
  }

  private async *executeArrayDecl(
    node: ArrayDeclNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    const size = this.evaluateExpression(node.size) as number

    if (size <= 0 || size > 1000) {
      throw {
        message: `Dimensiunea array-ului trebuie să fie între 1 și 1000 (ai dat ${size})`,
        line: node.line,
      } as InterpreterError
    }

    const typeStr = this.typeToString(node.varType)
    const defaultVal = this.getDefaultValue(node.varType)
    let arr: Value[]
    let explanation: string

    if (node.initializer) {
      arr = node.initializer.map(expr => this.evaluateExpression(expr))
      // Pad with default values if needed
      while (arr.length < size) {
        arr.push(defaultVal)
      }
      explanation = `Declarăm array-ul ${node.name}[${size}] și îl inițializăm cu valorile {${arr.slice(0, Math.min(5, arr.length)).map(v => this.valueToString(v)).join(', ')}${arr.length > 5 ? ', ...' : ''}}`
    } else {
      arr = new Array(size).fill(defaultVal)
      explanation = `Declarăm array-ul ${node.name}[${size}] de tip ${typeStr} (inițializat cu ${this.valueToString(defaultVal)})`
    }

    this.arrays.set(node.name, arr)
    this.arrayTypes.set(node.name, node.varType)
    yield this.createState(node.line, explanation, false, undefined, { name: node.name, index: -1 })
  }

  private async *executeAssignment(
    node: AssignmentNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    const newValue = this.evaluateExpression(node.value)
    let finalValue: Value

    if (node.operator === '=') {
      finalValue = newValue
    } else {
      const currentValue = this.variables.get(node.name)
      if (currentValue === undefined) {
        throw {
          message: `Variabila ${node.name} nu a fost declarată`,
          line: node.line,
        } as InterpreterError
      }
      if (typeof currentValue !== 'number' || typeof newValue !== 'number') {
        throw {
          message: `Operatorul ${node.operator} poate fi folosit doar cu numere`,
          line: node.line,
        } as InterpreterError
      }
      finalValue = node.operator === '+=' ? currentValue + newValue : currentValue - newValue
    }

    const oldValue = this.variables.get(node.name)
    this.variables.set(node.name, finalValue)
    
    let explanation: string
    if (node.operator === '=') {
      explanation = `Atribuim ${node.name} = ${this.valueToString(finalValue)}`
    } else {
      explanation = `${node.name} ${node.operator} ${newValue} → ${node.name} devine ${this.valueToString(finalValue)} (era ${this.valueToString(oldValue ?? 0)})`
    }

    yield this.createState(node.line, explanation, false, node.name)
  }

  private async *executeArrayAssignment(
    node: ArrayAssignmentNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    const arr = this.arrays.get(node.name)
    if (!arr) {
      throw {
        message: `Array-ul ${node.name} nu a fost declarat`,
        line: node.line,
      } as InterpreterError
    }

    const index = this.evaluateExpression(node.index) as number
    if (index < 0 || index >= arr.length) {
      throw {
        message: `Index ${index} în afara limitelor array-ului ${node.name}[${arr.length}]`,
        line: node.line,
      } as InterpreterError
    }

    const newValue = this.evaluateExpression(node.value)
    let finalValue: Value

    if (node.operator === '=') {
      finalValue = newValue
    } else {
      const currentValue = arr[index]
      if (typeof currentValue !== 'number' || typeof newValue !== 'number') {
        throw {
          message: `Operatorul ${node.operator} poate fi folosit doar cu numere`,
          line: node.line,
        } as InterpreterError
      }
      finalValue = node.operator === '+=' ? currentValue + newValue : currentValue - newValue
    }

    const oldValue = arr[index]
    arr[index] = finalValue

    const explanation =
      node.operator === '='
        ? `Atribuim ${node.name}[${index}] = ${this.valueToString(finalValue)}`
        : `${node.name}[${index}] ${node.operator} ${newValue} → devine ${this.valueToString(finalValue)} (era ${this.valueToString(oldValue)})`

    yield this.createState(node.line, explanation, false, undefined, { name: node.name, index })
  }

  private async *executeIf(
    node: IfNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    const condition = this.evaluateExpression(node.condition)
    const conditionStr = this.expressionToString(node.condition)

    if (condition) {
      yield this.createState(
        node.line,
        `Evaluăm condiția: ${conditionStr} → adevărat, intrăm în ramura if`
      )
      return yield* this.executeStatement(node.thenBranch)
    } else {
      if (node.elseBranch) {
        yield this.createState(
          node.line,
          `Evaluăm condiția: ${conditionStr} → fals, intrăm în ramura else`
        )
        return yield* this.executeStatement(node.elseBranch)
      } else {
        yield this.createState(
          node.line,
          `Evaluăm condiția: ${conditionStr} → fals, sărim peste if`
        )
      }
    }
  }

  private async *executeFor(
    node: ForNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    const loopKey = `for_${node.line}`
    this.loopCounts.set(loopKey, 0)

    // Init
    if (node.init) {
      yield* this.executeStatement(node.init)
    }

    // Check condition and loop
    while (true) {
      const count = this.loopCounts.get(loopKey) || 0
      if (count >= this.maxSteps) {
        throw {
          message: `Bucla for a depășit limita de ${this.maxSteps} iterații. Verifică condiția de oprire.`,
          line: node.line,
        } as InterpreterError
      }
      this.loopCounts.set(loopKey, count + 1)

      // Check condition
      if (node.condition) {
        const condition = this.evaluateExpression(node.condition)
        const conditionStr = this.expressionToString(node.condition)
        
        if (!condition) {
          yield this.createState(
            node.line,
            `Verificăm condiția for: ${conditionStr} → fals, ieșim din buclă`
          )
          break
        }
        
        yield this.createState(
          node.line,
          `Verificăm condiția for: ${conditionStr} → adevărat, continuăm iterația ${count + 1}`
        )
      }

      // Execute body
      const result = yield* this.executeBlockOrStatement(node.body)
      if (result === 'break') break
      if (result === 'return') return result
      // continue just skips to update

      // Update
      if (node.update) {
        yield* this.executeStatement(node.update)
      }
    }
  }

  private async *executeWhile(
    node: WhileNode
  ): AsyncGenerator<ExecutionState | InputRequest, 'break' | 'continue' | 'return' | void, Value | undefined> {
    const loopKey = `while_${node.line}`
    this.loopCounts.set(loopKey, 0)

    while (true) {
      const count = this.loopCounts.get(loopKey) || 0
      if (count >= this.maxSteps) {
        throw {
          message: `Bucla while a depășit limita de ${this.maxSteps} iterații. Verifică condiția de oprire.`,
          line: node.line,
        } as InterpreterError
      }
      this.loopCounts.set(loopKey, count + 1)

      const condition = this.evaluateExpression(node.condition)
      const conditionStr = this.expressionToString(node.condition)

      if (!condition) {
        yield this.createState(
          node.line,
          `Verificăm condiția while: ${conditionStr} → fals, ieșim din buclă`
        )
        break
      }

      yield this.createState(
        node.line,
        `Verificăm condiția while: ${conditionStr} → adevărat, continuăm iterația ${count + 1}`
      )

      const result = yield* this.executeBlockOrStatement(node.body)
      if (result === 'break') break
      if (result === 'return') return result
      // continue just starts next iteration
    }
  }

  private async *executeCin(
    node: CinNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    for (const target of node.targets) {
      let request: InputRequest
      let varName: string
      let arrayIndex: number | undefined

      if (typeof target === 'string') {
        request = { type: 'input', target, isArray: false }
        varName = target
      } else if ('type' in target && target.type === 'MemberAccess') {
        // Member access: cin >> obj.member
        // For now, just skip this as it requires more complex handling
        throw {
          message: 'cin >> pentru membrii de struct/class nu este încă suportat',
          line: node.line,
        } as InterpreterError
      } else {
        // Array access: cin >> arr[index]
        const arrTarget = target as { name: string; index: ExpressionNode }
        const index = this.evaluateExpression(arrTarget.index) as number
        request = { type: 'input', target: arrTarget.name, isArray: true, index }
        varName = arrTarget.name
        arrayIndex = index
      }

      // Yield input request and wait for value
      const value = yield request

      if (value === undefined) {
        throw {
          message: 'Așteptăm input de la utilizator',
          line: node.line,
        } as InterpreterError
      }

      if (typeof target === 'string') {
        this.variables.set(target, value)
        yield this.createState(
          node.line,
          `Citim de la tastatură: ${target} = ${value}`,
          false,
          varName
        )
      } else if (!('type' in target)) {
        const arrTarget = target as { name: string; index: ExpressionNode }
        const arr = this.arrays.get(arrTarget.name)
        if (!arr) {
          throw {
            message: `Array-ul ${arrTarget.name} nu a fost declarat`,
            line: node.line,
          } as InterpreterError
        }
        const index = this.evaluateExpression(arrTarget.index) as number
        arr[index] = value
        yield this.createState(
          node.line,
          `Citim de la tastatură: ${arrTarget.name}[${index}] = ${value}`,
          false,
          undefined,
          { name: arrTarget.name, index: arrayIndex! }
        )
      }
    }
  }

  private async *executeCout(
    node: CoutNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    let outputText = ''
    const parts: string[] = []

    for (const expr of node.expressions) {
      if (expr === 'endl') {
        outputText += '\n'
        parts.push('endl')
      } else {
        const value = this.evaluateExpression(expr)
        outputText += String(value)
        parts.push(String(value))
      }
    }

    this.output += outputText
    yield this.createState(
      node.line,
      `Afișăm: ${parts.map(p => p === 'endl' ? '\\n' : `"${p}"`).join(' ')}`
    )
  }

  private async *executeIncrement(
    node: IncrementNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    const currentValue = this.variables.get(node.name)
    if (currentValue === undefined) {
      throw {
        message: `Variabila ${node.name} nu a fost declarată`,
        line: node.line,
      } as InterpreterError
    }

    if (typeof currentValue !== 'number') {
      throw {
        message: `Operatorul ${node.operator} poate fi folosit doar cu numere`,
        line: node.line,
      } as InterpreterError
    }

    const newValue = node.operator === '++' ? currentValue + 1 : currentValue - 1
    this.variables.set(node.name, newValue)

    const explanation = node.operator === '++'
      ? `Incrementăm ${node.name}++ → ${node.name} devine ${newValue} (era ${currentValue})`
      : `Decrementăm ${node.name}-- → ${node.name} devine ${newValue} (era ${currentValue})`

    yield this.createState(node.line, explanation, false, node.name)
  }

  private async *executeReturn(
    node: ReturnNode
  ): AsyncGenerator<ExecutionState | InputRequest, void, Value | undefined> {
    if (node.value) {
      const value = this.evaluateExpression(node.value)
      yield this.createState(node.line, `return ${value} - programul se termină`)
    } else {
      yield this.createState(node.line, 'return - programul se termină')
    }
  }

  private evaluateExpression(node: ExpressionNode): Value {
    switch (node.type) {
      case 'NumberLiteral':
        return node.value

      case 'StringLiteral':
        return node.value

      case 'BoolLiteral':
        return node.value ? 1 : 0

      case 'CharLiteral':
        return node.value

      case 'NullLiteral':
        return { isPointer: true, address: null, targetType: 'void' } as Pointer

      case 'This':
        throw {
          message: '"this" nu este suportat în acest context',
          line: node.line,
        } as InterpreterError

      case 'Identifier': {
        // Check for reference - resolve to actual variable
        const ref = this.references.get(node.name)
        if (ref) {
          if (ref.targetIndex !== undefined) {
            const arr = this.arrays.get(ref.targetName)
            return arr ? arr[ref.targetIndex] : 0
          }
          const val = this.variables.get(ref.targetName)
          return val !== undefined ? val : 0
        }
        
        const value = this.variables.get(node.name)
        if (value === undefined) {
          throw {
            message: `Variabila ${node.name} nu a fost declarată`,
            line: node.line,
          } as InterpreterError
        }
        return value
      }

      case 'ArrayAccess': {
        const arr = this.arrays.get(node.name)
        if (!arr) {
          throw {
            message: `Array-ul ${node.name} nu a fost declarat`,
            line: node.line,
          } as InterpreterError
        }
        const index = this.evaluateExpression(node.index) as number
        if (index < 0 || index >= arr.length) {
          throw {
            message: `Index ${index} în afara limitelor array-ului ${node.name}[${arr.length}]`,
            line: node.line,
          } as InterpreterError
        }
        return arr[index]
      }

      case 'BinaryOp': {
        const left = this.evaluateExpression(node.left)
        const right = this.evaluateExpression(node.right)
        return this.evaluateBinaryOp(node.operator, left, right, node.line)
      }

      case 'UnaryOp': {
        const operand = this.evaluateExpression(node.operand)
        if (node.operator === '-') {
          if (typeof operand !== 'number') {
            throw {
              message: 'Operatorul - unary poate fi folosit doar cu numere',
              line: node.line,
            } as InterpreterError
          }
          return -operand
        }
        if (node.operator === '!') {
          return operand ? 0 : 1
        }
        throw {
          message: `Operator unary necunoscut: ${node.operator}`,
          line: node.line,
        } as InterpreterError
      }

      case 'Increment': {
        // Check for reference
        const ref = this.references.get(node.name)
        let currentValue: Value
        
        if (ref) {
          if (ref.targetIndex !== undefined) {
            const arr = this.arrays.get(ref.targetName)!
            currentValue = arr[ref.targetIndex]
          } else {
            currentValue = this.variables.get(ref.targetName)!
          }
        } else {
          currentValue = this.variables.get(node.name)!
        }
        
        if (currentValue === undefined) {
          throw {
            message: `Variabila ${node.name} nu a fost declarată`,
            line: node.line,
          } as InterpreterError
        }
        if (typeof currentValue !== 'number') {
          throw {
            message: `Operatorul ${node.operator} poate fi folosit doar cu numere`,
            line: node.line,
          } as InterpreterError
        }
        const newValue = node.operator === '++' ? currentValue + 1 : currentValue - 1
        
        if (ref) {
          if (ref.targetIndex !== undefined) {
            this.arrays.get(ref.targetName)![ref.targetIndex] = newValue
          } else {
            this.variables.set(ref.targetName, newValue)
          }
        } else {
          this.variables.set(node.name, newValue)
        }
        return node.prefix ? newValue : currentValue
      }

      case 'MemberAccess': {
        const obj = this.evaluateExpression(node.object) as StructInstance
        if (!obj || typeof obj !== 'object' || !('members' in obj)) {
          throw {
            message: 'Acces la membru pe non-struct/class',
            line: node.line,
          } as InterpreterError
        }
        const memberValue = obj.members[node.member]
        if (memberValue === undefined) {
          throw {
            message: `Membrul ${node.member} nu există în ${obj.typeName}`,
            line: node.line,
          } as InterpreterError
        }
        return memberValue
      }

      case 'PointerMemberAccess': {
        // ptr->member is equivalent to (*ptr).member
        const ptr = this.evaluateExpression(node.pointer) as Pointer
        if (!ptr || typeof ptr !== 'object' || !('isPointer' in ptr)) {
          throw {
            message: 'Operatorul -> poate fi folosit doar cu pointeri',
            line: node.line,
          } as InterpreterError
        }
        if (ptr.address === null) {
          throw {
            message: 'Dereferențiere de pointer null!',
            line: node.line,
          } as InterpreterError
        }
        const obj = this.pointerMemory.get(ptr.address) as StructInstance
        if (!obj || typeof obj !== 'object' || !('members' in obj)) {
          throw {
            message: 'Pointerul nu indică spre un struct/class valid',
            line: node.line,
          } as InterpreterError
        }
        return obj.members[node.member]
      }

      case 'Dereference': {
        const ptr = this.evaluateExpression(node.operand) as Pointer
        if (!ptr || typeof ptr !== 'object' || !('isPointer' in ptr)) {
          throw {
            message: 'Operatorul * de dereferențiere poate fi folosit doar cu pointeri',
            line: node.line,
          } as InterpreterError
        }
        if (ptr.address === null) {
          throw {
            message: 'Dereferențiere de pointer null!',
            line: node.line,
          } as InterpreterError
        }
        const value = this.pointerMemory.get(ptr.address)
        if (value === undefined) {
          throw {
            message: 'Acces la memorie neinițializată',
            line: node.line,
          } as InterpreterError
        }
        return value
      }

      case 'AddressOf': {
        // Get address of a variable
        if (node.operand.type !== 'Identifier') {
          throw {
            message: 'Operatorul & poate fi folosit doar cu variabile',
            line: node.line,
          } as InterpreterError
        }
        const varName = node.operand.name
        const value = this.variables.get(varName)
        if (value === undefined) {
          throw {
            message: `Variabila ${varName} nu a fost declarată`,
            line: node.line,
          } as InterpreterError
        }
        // Allocate in simulated memory and return pointer
        const address = this.nextAddress++
        this.pointerMemory.set(address, value)
        return { isPointer: true, address, targetType: 'int' } as Pointer  // Simplified type
      }

      case 'NewExpression': {
        // Allocate memory
        const address = this.nextAddress++
        let value: Value
        
        if (node.arraySize) {
          // Array allocation: new int[10]
          const size = this.evaluateExpression(node.arraySize) as number
          const arr: Value[] = new Array(size).fill(this.getDefaultValue(node.allocType))
          this.pointerMemory.set(address, arr as unknown as Value)
        } else if (typeof node.allocType === 'object' && ('struct' in node.allocType || 'class' in node.allocType)) {
          // Struct/class allocation
          const typeName = 'struct' in node.allocType ? node.allocType.struct : node.allocType.class
          value = this.createStructInstance(typeName)
          this.pointerMemory.set(address, value)
        } else {
          // Primitive allocation
          value = this.getDefaultValue(node.allocType)
          this.pointerMemory.set(address, value)
        }
        
        return { isPointer: true, address, targetType: node.allocType } as Pointer
      }

      case 'FunctionCall': {
        // For now, just return 0 - full execution is handled in executeStatement
        // This is for expressions like: int x = func();
        return 0
      }

      default:
        throw {
          message: `Expresie necunoscută: ${(node as { type: string }).type}`,
          line: (node as { line: number }).line,
        } as InterpreterError
    }
  }

  private evaluateBinaryOp(operator: string, left: Value, right: Value, line: number): Value {
    // String concatenation
    if (operator === '+' && (typeof left === 'string' || typeof right === 'string')) {
      return String(left) + String(right)
    }

    // Numeric operations
    if (typeof left === 'number' && typeof right === 'number') {
      switch (operator) {
        case '+':
          return left + right
        case '-':
          return left - right
        case '*':
          return left * right
        case '/':
          if (right === 0) {
            throw {
              message: 'Împărțire la zero!',
              line,
            } as InterpreterError
          }
          return Math.floor(left / right)
        case '%':
          if (right === 0) {
            throw {
              message: 'Modulo la zero!',
              line,
            } as InterpreterError
          }
          return left % right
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
        case '&&':
          return left && right ? 1 : 0
        case '||':
          return left || right ? 1 : 0
      }
    }

    // String comparison
    if (typeof left === 'string' && typeof right === 'string') {
      switch (operator) {
        case '==':
          return left === right ? 1 : 0
        case '!=':
          return left !== right ? 1 : 0
        case '<':
          return left < right ? 1 : 0
        case '>':
          return left > right ? 1 : 0
        case '<=':
          return left <= right ? 1 : 0
        case '>=':
          return left >= right ? 1 : 0
      }
    }

    throw {
      message: `Operație invalidă: ${typeof left} ${operator} ${typeof right}`,
      line,
    } as InterpreterError
  }

  private expressionToString(node: ExpressionNode): string {
    switch (node.type) {
      case 'NumberLiteral':
        return String(node.value)
      case 'StringLiteral':
        return `"${node.value}"`
      case 'Identifier':
        return `${node.name}(=${this.variables.get(node.name)})`
      case 'ArrayAccess': {
        const idx = this.evaluateExpression(node.index)
        const arr = this.arrays.get(node.name)
        return `${node.name}[${idx}](=${arr ? arr[idx as number] : '?'})`
      }
      case 'BinaryOp':
        return `${this.expressionToString(node.left)} ${node.operator} ${this.expressionToString(node.right)}`
      case 'UnaryOp':
        return `${node.operator}${this.expressionToString(node.operand)}`
      case 'Increment':
        return node.prefix ? `${node.operator}${node.name}` : `${node.name}${node.operator}`
      default:
        return '?'
    }
  }

  private createState(
    line: number,
    explanation: string,
    finished = false,
    highlightedVar?: string,
    highlightedArray?: { name: string; index: number }
  ): ExecutionState {
    this.stepIndex++

    const variables: Record<string, number | string> = {}
    this.variables.forEach((value, key) => {
      // Convert complex values to displayable form
      if (typeof value === 'number' || typeof value === 'string') {
        variables[key] = value
      } else if (typeof value === 'object' && value !== null) {
        if ('isPointer' in value) {
          variables[key] = value.address === null ? 'nullptr' : `0x${value.address.toString(16)}`
        } else if ('isReference' in value) {
          variables[key] = `&${value.targetName}`
        } else if ('typeName' in value) {
          variables[key] = `${value.typeName}{...}`
        }
      }
    })

    const arrays: Record<string, (number | string)[]> = {}
    this.arrays.forEach((value, key) => {
      arrays[key] = value.map(v => {
        if (typeof v === 'number' || typeof v === 'string') return v
        return String(v)
      })
    })

    // Collect struct instances
    const structs: Record<string, StructInstance> = {}
    this.variables.forEach((value, key) => {
      if (typeof value === 'object' && value !== null && 'typeName' in value) {
        structs[key] = value as StructInstance
      }
    })

    // Collect pointers
    const pointers: Record<string, { address: number | null; target?: string }> = {}
    this.variables.forEach((value, key) => {
      if (typeof value === 'object' && value !== null && 'isPointer' in value) {
        const ptr = value as Pointer
        pointers[key] = { 
          address: ptr.address,
          target: ptr.address !== null ? `mem[${ptr.address}]` : undefined
        }
      }
    })

    // Get call stack names
    const callStack = this.callStack.map(scope => scope.name)

    return {
      stepIndex: this.stepIndex,
      currentLine: line,
      variables,
      arrays,
      structs,
      pointers,
      callStack,
      output: this.output,
      finished,
      explanation,
      highlightedVar,
      highlightedArray,
    }
  }
}