/**
 * Live Variable Parser - Enhanced Version
 * Parses C++ code in real-time to extract variable declarations and assignments
 * for live debugging and visualization in the playground.
 */

export interface LiveVariable {
  name: string
  value: string | number | null
  type: string
  line: number
  isArray?: boolean
  arraySize?: number
  arrayValues?: (string | number | null)[]
  history?: { line: number; value: string | number | null }[]
}

export interface ParsedVariables {
  variables: LiveVariable[]
  errors: string[]
}

// Supported C++ types
const CPP_TYPES = ['int', 'long long', 'long', 'short', 'float', 'double', 'char', 'bool', 'string', 'unsigned int', 'unsigned']

// Type for variable tracker
interface VarData {
  value: string | number | null
  type: string
  declLine: number
  lastUpdateLine: number
  history: { line: number; value: string | number | null }[]
}

// Type for array tracker
interface ArrayData {
  values: (string | number | null)[]
  type: string
  size: number
  declLine: number
  lastUpdateLine: number
}

/**
 * Parses C++ code and extracts all variable declarations with their values
 */
export function parseLiveVariables(code: string): ParsedVariables {
  const variables: LiveVariable[] = []
  const errors: string[] = []
  
  // Track variable values - stores current value and type
  const varTracker = new Map<string, VarData>()
  
  // Track array values
  const arrayTracker = new Map<string, ArrayData>()

  // Split code into lines and process each
  const lines = code.split('\n')
  
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const rawLine = lines[lineIdx]
    const lineNum = lineIdx + 1
    
    // Process multiple statements on one line (split by semicolons)
    const statements = splitStatements(rawLine)
    
    for (const stmt of statements) {
      processStatement(stmt, lineNum, varTracker, arrayTracker)
    }
  }
  
  // Convert trackers to output format
  for (const [name, data] of varTracker) {
    variables.push({
      name,
      value: data.value,
      type: data.type,
      line: data.lastUpdateLine,
      history: data.history,
    })
  }
  
  for (const [name, data] of arrayTracker) {
    variables.push({
      name,
      value: null,
      type: data.type,
      line: data.lastUpdateLine,
      isArray: true,
      arraySize: data.size,
      arrayValues: [...data.values],
    })
  }
  
  // Sort by declaration line, then by name
  variables.sort((a, b) => {
    const aLine = a.history?.[0]?.line || a.line
    const bLine = b.history?.[0]?.line || b.line
    return aLine - bLine || a.name.localeCompare(b.name)
  })
  
  return { variables, errors }
}

/**
 * Split a line into individual statements
 */
function splitStatements(line: string): string[] {
  const statements: string[] = []
  let current = ''
  let inString = false
  let stringChar = ''
  let depth = 0
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const prevChar = i > 0 ? line[i - 1] : ''
    
    // Track string literals
    if ((char === '"' || char === "'") && prevChar !== '\\') {
      if (!inString) {
        inString = true
        stringChar = char
      } else if (char === stringChar) {
        inString = false
      }
    }
    
    // Track braces/parentheses depth
    if (!inString) {
      if (char === '{' || char === '(' || char === '[') depth++
      if (char === '}' || char === ')' || char === ']') depth--
    }
    
    // Split on semicolon at depth 0
    if (char === ';' && !inString && depth === 0) {
      if (current.trim()) {
        statements.push(current.trim() + ';')
      }
      current = ''
    } else {
      current += char
    }
  }
  
  // Don't forget remaining content (incomplete statements)
  if (current.trim()) {
    statements.push(current.trim())
  }
  
  return statements
}

/**
 * Process a single statement
 */
function processStatement(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>,
  arrayTracker: Map<string, ArrayData>
): void {
  const trimmed = stmt.trim()
  
  // Skip empty, comments, preprocessor, namespaces
  if (!trimmed || 
      trimmed.startsWith('//') || 
      trimmed.startsWith('#') || 
      trimmed.startsWith('/*') ||
      trimmed.startsWith('using ') ||
      trimmed.startsWith('namespace ') ||
      trimmed === '{' || 
      trimmed === '}' ||
      /\bint\s+main\s*\(/.test(trimmed) ||
      /\bvoid\s+\w+\s*\(/.test(trimmed) ||
      trimmed.startsWith('return ') ||
      trimmed === 'return;') {
    return
  }
  
  // Try each pattern in order of specificity
  
  // 1. Array declaration with initialization: int v[5] = {1,2,3}; or int v[] = {1,2,3};
  if (tryParseArrayDecl(trimmed, lineNum, arrayTracker)) return
  
  // 2. Char array with string: char s[] = "hello";
  if (tryParseCharArray(trimmed, lineNum, arrayTracker)) return
  
  // 3. Variable declaration with initialization: int n = 5;
  if (tryParseVarDeclWithInit(trimmed, lineNum, varTracker)) return
  
  // 4. Variable declaration without initialization: int n; or int a, b, c;
  if (tryParseVarDecl(trimmed, lineNum, varTracker)) return
  
  // 5. Compound assignment: n += 5;
  if (tryParseCompoundAssign(trimmed, lineNum, varTracker)) return
  
  // 6. Increment/decrement: n++; ++n; n--; --n;
  if (tryParseIncrement(trimmed, lineNum, varTracker)) return
  
  // 7. Array element assignment: v[0] = 5;
  if (tryParseArrayAssign(trimmed, lineNum, arrayTracker, varTracker)) return
  
  // 8. Simple assignment: n = 10; or n = a + b;
  if (tryParseAssignment(trimmed, lineNum, varTracker)) return
}

/**
 * Try to parse array declaration
 */
function tryParseArrayDecl(
  stmt: string,
  lineNum: number,
  arrayTracker: Map<string, ArrayData>
): boolean {
  // Build type pattern
  const typePattern = CPP_TYPES.map(t => t.replace(/\s+/g, '\\s+')).join('|')
  const regex = new RegExp(`^\\s*(${typePattern})\\s+([a-zA-Z_][a-zA-Z0-9_]*)\\s*\\[(\\d*)\\]\\s*(?:=\\s*\\{([^}]*)\\})?\\s*;?$`)
  
  const match = stmt.match(regex)
  if (!match) return false
  
  const [, type, name, sizeStr, valuesStr] = match
  const normalizedType = type.replace(/\s+/g, ' ')
  const values: (string | number | null)[] = []
  
  if (valuesStr) {
    const parts = valuesStr.split(',').map(v => v.trim()).filter(v => v)
    for (const part of parts) {
      values.push(parseValue(part, normalizedType, new Map()))
    }
  }
  
  const size = sizeStr ? parseInt(sizeStr, 10) : Math.max(values.length, 1)
  
  // Fill remaining with defaults
  while (values.length < size) {
    values.push(normalizedType === 'string' ? '' : 0)
  }
  
  arrayTracker.set(name, { 
    values, 
    type: normalizedType, 
    size, 
    declLine: lineNum, 
    lastUpdateLine: lineNum 
  })
  
  return true
}

/**
 * Try to parse char array with string literal
 */
function tryParseCharArray(
  stmt: string,
  lineNum: number,
  arrayTracker: Map<string, ArrayData>
): boolean {
  const match = stmt.match(/^\s*char\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\[(\d*)\]\s*=\s*"([^"]*)"\s*;?$/)
  if (!match) return false
  
  const [, name, , strValue] = match
  const values: (string | number | null)[] = strValue.split('').map(c => `'${c}'`)
  values.push("'\\0'")
  
  arrayTracker.set(name, { 
    values, 
    type: 'char', 
    size: values.length, 
    declLine: lineNum, 
    lastUpdateLine: lineNum 
  })
  
  return true
}

/**
 * Try to parse variable declaration with initialization
 */
function tryParseVarDeclWithInit(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>
): boolean {
  // Build type pattern - be more flexible
  const typePattern = CPP_TYPES.map(t => t.replace(/\s+/g, '\\s+')).join('|')
  const regex = new RegExp(`^\\s*(${typePattern})\\s+([a-zA-Z_][a-zA-Z0-9_]*)\\s*=\\s*(.+?)\\s*;?$`)
  
  const match = stmt.match(regex)
  if (!match) return false
  
  const [, type, name, valueStr] = match
  
  // Make sure it's not an array declaration
  if (valueStr.trim().startsWith('{')) return false
  
  const normalizedType = type.replace(/\s+/g, ' ')
  const value = parseValue(valueStr, normalizedType, varTracker)
  
  const existing = varTracker.get(name)
  const history = existing?.history ? [...existing.history] : []
  history.push({ line: lineNum, value })
  
  varTracker.set(name, { 
    value, 
    type: normalizedType, 
    declLine: existing?.declLine || lineNum, 
    lastUpdateLine: lineNum,
    history
  })
  
  return true
}

/**
 * Try to parse variable declaration without initialization
 */
function tryParseVarDecl(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>
): boolean {
  // Build type pattern
  const typePattern = CPP_TYPES.map(t => t.replace(/\s+/g, '\\s+')).join('|')
  const regex = new RegExp(`^\\s*(${typePattern})\\s+([a-zA-Z_][a-zA-Z0-9_,\\s]+)\\s*;?$`)
  
  const match = stmt.match(regex)
  if (!match) return false
  
  const [, type, namesStr] = match
  const normalizedType = type.replace(/\s+/g, ' ')
  
  // Split multiple declarations: int a, b, c;
  const names = namesStr.split(',').map(n => n.trim()).filter(n => n && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(n))
  
  for (const name of names) {
    // Skip if already declared (this is a re-declaration, shouldn't happen in valid code)
    if (!varTracker.has(name)) {
      varTracker.set(name, { 
        value: null, 
        type: normalizedType, 
        declLine: lineNum, 
        lastUpdateLine: lineNum,
        history: [{ line: lineNum, value: null }]
      })
    }
  }
  
  return names.length > 0
}

/**
 * Try to parse compound assignment (+=, -=, etc.)
 */
function tryParseCompoundAssign(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>
): boolean {
  const match = stmt.match(/^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*(\+=|-=|\*=|\/=|%=)\s*(.+?)\s*;?$/)
  if (!match) return false
  
  const [, name, op, valueStr] = match
  const existing = varTracker.get(name)
  
  if (!existing) return false
  
  const currentVal = existing.value
  const operand = parseValue(valueStr, existing.type, varTracker)
  
  if (typeof currentVal === 'number' && typeof operand === 'number') {
    let newValue: number
    switch (op) {
      case '+=': newValue = currentVal + operand; break
      case '-=': newValue = currentVal - operand; break
      case '*=': newValue = currentVal * operand; break
      case '/=': newValue = existing.type.includes('int') ? Math.floor(currentVal / operand) : currentVal / operand; break
      case '%=': newValue = currentVal % operand; break
      default: return false
    }
    
    const history = [...existing.history]
    history.push({ line: lineNum, value: newValue })
    varTracker.set(name, { 
      ...existing, 
      value: newValue, 
      lastUpdateLine: lineNum,
      history
    })
    return true
  }
  
  return false
}

/**
 * Try to parse increment/decrement
 */
function tryParseIncrement(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>
): boolean {
  // Match: n++; ++n; n--; --n;
  const match = stmt.match(/^\s*(\+\+|--)?([a-zA-Z_][a-zA-Z0-9_]*)(\+\+|--)?\s*;?$/)
  if (!match) return false
  
  const [, pre, name, post] = match
  const op = pre || post
  if (!op) return false
  
  const existing = varTracker.get(name)
  if (!existing || typeof existing.value !== 'number') return false
  
  const newValue = op === '++' ? existing.value + 1 : existing.value - 1
  
  const history = [...existing.history]
  history.push({ line: lineNum, value: newValue })
  varTracker.set(name, { 
    ...existing, 
    value: newValue, 
    lastUpdateLine: lineNum,
    history
  })
  
  return true
}

/**
 * Try to parse array element assignment
 */
function tryParseArrayAssign(
  stmt: string,
  lineNum: number,
  arrayTracker: Map<string, ArrayData>,
  varTracker: Map<string, VarData>
): boolean {
  const match = stmt.match(/^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\[(.+?)\]\s*=\s*(.+?)\s*;?$/)
  if (!match) return false
  
  const [, name, indexExpr, valueStr] = match
  const existing = arrayTracker.get(name)
  
  if (!existing) return false
  
  // Try to evaluate index
  const index = parseValue(indexExpr, 'int', varTracker)
  if (typeof index !== 'number' || index < 0 || index >= existing.values.length) return false
  
  const value = parseValue(valueStr, existing.type, varTracker)
  existing.values[index] = value
  existing.lastUpdateLine = lineNum
  
  return true
}

/**
 * Try to parse simple assignment
 */
function tryParseAssignment(
  stmt: string,
  lineNum: number,
  varTracker: Map<string, VarData>
): boolean {
  // Match: name = expression;
  // But not: name += expression; or name[i] = expression;
  const match = stmt.match(/^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+?)\s*;?$/)
  if (!match) return false
  
  const [, name, valueStr] = match
  
  // Skip compound assignments (already handled)
  if (/^[+\-*/%&|^]=/.test(valueStr.trim())) return false
  
  const existing = varTracker.get(name)
  if (!existing) {
    // Variable not declared - this shouldn't happen in valid C++, but let's be lenient
    // We'll skip it since we don't know the type
    return false
  }
  
  const value = parseValue(valueStr, existing.type, varTracker)
  
  const history = [...existing.history]
  history.push({ line: lineNum, value })
  varTracker.set(name, { 
    ...existing, 
    value, 
    lastUpdateLine: lineNum,
    history
  })
  
  return true
}

/**
 * Parse a value string to its actual value
 * Now accepts varTracker to resolve variable references
 */
function parseValue(
  valueStr: string, 
  type: string,
  varTracker: Map<string, VarData>
): string | number | null {
  const trimmed = valueStr.trim()
  
  // String literal
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1)
  }
  
  // Char literal
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed
  }
  
  // Boolean
  if (type === 'bool') {
    if (trimmed === 'true' || trimmed === '1') return 1
    if (trimmed === 'false' || trimmed === '0') return 0
    return null
  }
  
  // Check if it's a simple variable reference
  const simpleVarMatch = trimmed.match(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
  if (simpleVarMatch) {
    const refVar = varTracker.get(trimmed)
    if (refVar && refVar.value !== null) {
      return refVar.value
    }
  }
  
  // Try to evaluate expression with variable substitution
  if (['int', 'long long', 'long', 'short', 'float', 'double', 'unsigned int', 'unsigned'].includes(type)) {
    const evaluated = evaluateExpression(trimmed, varTracker)
    if (evaluated !== null) {
      return type === 'float' || type === 'double' ? evaluated : Math.floor(evaluated)
    }
  }
  
  // Try parsing as plain number
  const num = parseFloat(trimmed)
  if (!isNaN(num)) {
    return type === 'int' || type === 'long long' || type === 'long' || type === 'short' 
      ? Math.floor(num) 
      : num
  }
  
  // For strings, return the expression as-is (might be a variable name we can't resolve)
  if (type === 'string') {
    return trimmed
  }
  
  return null
}

/**
 * Evaluate a mathematical expression, substituting known variables
 */
function evaluateExpression(
  expr: string,
  varTracker: Map<string, VarData>
): number | null {
  let substituted = expr
  
  // Replace variable names with their values
  // Sort by length (longest first) to avoid partial replacements
  const varNames = Array.from(varTracker.keys()).sort((a, b) => b.length - a.length)
  
  for (const name of varNames) {
    const data = varTracker.get(name)
    if (data && typeof data.value === 'number') {
      // Use word boundaries to avoid partial matches
      const regex = new RegExp(`\\b${name}\\b`, 'g')
      substituted = substituted.replace(regex, String(data.value))
    }
  }
  
  // Check if the result only contains safe characters
  if (!/^[\d\s+\-*/%().]+$/.test(substituted)) {
    return null
  }
  
  try {
    // Safe evaluation using Function constructor
    const result = new Function(`return (${substituted})`)()
    if (typeof result === 'number' && isFinite(result)) {
      return result
    }
  } catch {
    // Expression couldn't be evaluated
  }
  
  return null
}

/**
 * Get the type display name
 */
export function getTypeDisplayName(type: string): string {
  const typeMap: Record<string, string> = {
    'int': 'Integer',
    'long long': 'Long',
    'long': 'Long',
    'short': 'Short',
    'float': 'Float',
    'double': 'Double',
    'char': 'Char',
    'bool': 'Boolean',
    'string': 'String',
    'unsigned int': 'Unsigned',
    'unsigned': 'Unsigned',
  }
  return typeMap[type] || type
}
