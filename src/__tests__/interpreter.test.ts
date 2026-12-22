import { describe, it, expect } from 'vitest'
import { compile, isInputRequest } from '../interpreter'
import type { ExecutionState } from '../interpreter'

const HEADER = '#include <iostream>\nusing namespace std;\n'

async function runProgram(source: string, inputs: (number | string)[] = []) {
  const { interpreter, errors } = compile(HEADER + source)
  if (!interpreter) throw errors[0]

  const states: ExecutionState[] = []
  const execution = interpreter.execute()
  let result = await execution.next()
  while (!result.done) {
    if (isInputRequest(result.value)) {
      result = await execution.next(inputs.shift())
    } else {
      states.push(result.value)
      result = await execution.next()
    }
  }
  return { states, output: states[states.length - 1].output }
}

const runMain = (body: string, inputs?: (number | string)[]) =>
  runProgram(`int main() {\n${body}\nreturn 0;\n}`, inputs)

describe('declarations and operators', () => {
  it('declares several variables in one statement', async () => {
    const { output } = await runMain('int a = 7, b = 2, v[3];\nv[0] = a + b;\ncout << v[0];')
    expect(output).toBe('9')
  })

  it('applies * only to the declarator it precedes', async () => {
    const { output } = await runMain('int x = 1;\nint *p = &x, y = 5;\ncout << *p + y;')
    expect(output).toBe('6')
  })

  it('truncates integer division toward zero', async () => {
    const { output } = await runMain('cout << 7 / 2 << " " << -7 / 2 << " " << -7 % 2;')
    expect(output).toBe('3 -3 -1')
  })

  it('supports compound assignment', async () => {
    const { output } = await runMain('int x = 10;\nx *= 3;\nx /= 4;\nx -= 2;\ncout << x;')
    expect(output).toBe('5')
  })

  it('short-circuits && and ||', async () => {
    const { output } = await runMain(
      'int v[2] = {4, 5};\nint i = -1;\nif (i >= 0 && v[i] > 0) cout << "da";\nelse cout << "nu";\nif (i < 0 || v[i] > 0) cout << "da";'
    )
    expect(output).toBe('nuda')
  })

  it('reads input into variables and array elements', async () => {
    const { output } = await runMain('int n, v[3];\ncin >> n >> v[1];\ncout << n + v[1];', [4, 6])
    expect(output).toBe('10')
  })
})

describe('scopes', () => {
  it('shares global variables between functions', async () => {
    const { output } = await runProgram(
      'int n = 1, v[2];\nvoid f() {\nn = n + 4;\nv[1] = n;\n}\nint main() {\nf();\ncout << n << v[1];\nreturn 0;\n}'
    )
    expect(output).toBe('55')
  })

  it('restores a shadowed variable when its block ends', async () => {
    const { output } = await runMain('int x = 1;\n{\nint x = 2;\ncout << x;\n}\ncout << x;')
    expect(output).toBe('21')
  })

  it('does not leak the for counter', async () => {
    await expect(runMain('for (int i = 0; i < 2; i++) {}\ncout << i;')).rejects.toMatchObject({
      message: 'Variabila i nu a fost declarată',
    })
  })
})

describe('functions', () => {
  it('uses the returned value inside expressions', async () => {
    const { output } = await runProgram(
      'int dublu(int a) {\nreturn a * 2;\n}\nint main() {\ncout << dublu(4) + dublu(dublu(1));\nreturn 0;\n}'
    )
    expect(output).toBe('12')
  })

  it('runs recursive functions with separate locals', async () => {
    const { output, states } = await runProgram(
      'int fact(int n) {\nif (n <= 1) return 1;\nreturn n * fact(n - 1);\n}\nint main() {\ncout << fact(5);\nreturn 0;\n}'
    )
    expect(output).toBe('120')
    expect(Math.max(...states.map((s) => s.callStack.length))).toBe(5)
  })

  it('keeps the caller unchanged when passing by value', async () => {
    const { output } = await runProgram(
      'void f(int a) {\na = 7;\n}\nint main() {\nint x = 1;\nf(x);\ncout << x;\nreturn 0;\n}'
    )
    expect(output).toBe('1')
  })

  it('modifies the caller through references, even when names collide', async () => {
    const { output } = await runProgram(
      'void schimba(int &a, int &b) {\nint aux = a;\na = b;\nb = aux;\n}\nint main() {\nint a = 1, b = 2, v[2] = {3, 4};\nschimba(b, a);\nschimba(v[0], v[1]);\ncout << a << b << v[0] << v[1];\nreturn 0;\n}'
    )
    expect(output).toBe('2143')
  })

  it('shares arrays passed as parameters', async () => {
    const { output } = await runProgram(
      'void umple(int v[], int n) {\nfor (int i = 0; i < n; i++) v[i] = i * i;\n}\nint main() {\nint a[3];\numple(a, 3);\ncout << a[0] << a[1] << a[2];\nreturn 0;\n}'
    )
    expect(output).toBe('014')
  })

  it('accepts a prototype followed by the definition', async () => {
    const { output } = await runProgram(
      'int f(int);\nint main() {\ncout << f(1);\nreturn 0;\n}\nint f(int x) {\nreturn x + 1;\n}'
    )
    expect(output).toBe('2')
  })

  it('stops infinite recursion with an error', async () => {
    await expect(
      runProgram('int f(int n) {\nreturn f(n + 1);\n}\nint main() {\ncout << f(0);\nreturn 0;\n}')
    ).rejects.toMatchObject({ line: 4 })
  })

  it('rejects using the result of a void function', async () => {
    await expect(
      runProgram('void f() {\n}\nint main() {\nint x = f();\nreturn 0;\n}')
    ).rejects.toMatchObject({ message: 'Funcția f nu returnează o valoare' })
  })
})

describe('pointers and structs', () => {
  it('continues after delete', async () => {
    const { output } = await runMain('int *p = new int(5);\ncout << *p;\ndelete p;\ncout << 2;')
    expect(output).toBe('52')
  })

  it('reports use after delete and double delete', async () => {
    const setup = 'int *p = new int(5);\ndelete p;\n'
    await expect(runMain(setup + 'cout << *p;')).rejects.toMatchObject({
      message: 'Acces la memorie eliberată cu delete',
    })
    await expect(runMain(setup + 'delete p;')).rejects.toMatchObject({
      message: 'Memoria a fost deja eliberată cu delete',
    })
  })

  it('writes through a pointer to a local variable', async () => {
    const { output } = await runMain('int x = 1;\nint *p = &x;\n*p = 9;\ncout << x;')
    expect(output).toBe('9')
  })

  it('indexes memory allocated with new[]', async () => {
    const { output } = await runMain('int *v = new int[3];\nv[2] = 8;\ncout << v[2];\ndelete[] v;')
    expect(output).toBe('8')
  })

  it('copies structs on assignment and reaches them through ->', async () => {
    const { output } = await runProgram(
      'struct Punct {\nint x;\n};\nint main() {\nPunct a;\na.x = 1;\nPunct b = a;\nb.x = 2;\nPunct *p = &a;\np->x += 4;\ncout << a.x << b.x;\nreturn 0;\n}'
    )
    expect(output).toBe('52')
  })
})

describe('errors', () => {
  it.each([
    ['int v[2];\nv[2] = 1;', 'Index 2 în afara limitelor array-ului v[2]'],
    ['int x = 1 / 0;', 'Împărțire la zero!'],
    ['x = 5;', 'Variabila x nu a fost declarată'],
  ])('reports the runtime error in %j', async (body, message) => {
    await expect(runMain(body)).rejects.toMatchObject({ message })
  })

  it('stops an infinite loop', async () => {
    await expect(runMain('while (true) {}')).rejects.toMatchObject({ line: 4 })
  })

  it('reports syntax errors with their line', () => {
    const { success, errors } = compile(HEADER + 'int main() {\nint x = 5\nreturn 0;\n}')
    expect(success).toBe(false)
    expect(errors[0].message).toContain('Se așteaptă ";"')
  })
})
