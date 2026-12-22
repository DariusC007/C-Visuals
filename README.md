# C++ Visual Bacalaureat

A learning platform for Romanian high school students preparing for the computer science Bacalaureat. It shows what a C++ program does one step at a time: which line is running, how variables and arrays change, and what gets printed.

Live: [cpp-visual.vercel.app](https://cpp-visual.vercel.app). The interface and the lessons are in Romanian.

## Features

- **72 interactive lessons** in 9 categories, from data types to sorting algorithms, strings and matrices
- **C++ playground** that runs your own code in the browser, step by step
- **Graph playground** for building graphs and inspecting degrees, connected components, chains and cycles
- **Local progress** kept in the browser, with no account needed
- **Print view** for every lesson

## The interpreter

The playground does not send code to a server. It uses a small C++ interpreter written in TypeScript, in [`src/interpreter`](src/interpreter):

```
source → Lexer → tokens → Parser → AST → Interpreter → execution states → UI
```

Three decisions shape it:

- **Generators for stepping.** The interpreter yields a state after each step, so the UI can pause, resume, or wait for `cin` without the interpreter knowing about React. Expressions are generators too, so `return n * fact(n - 1)` can be followed into every call.
- **Memory as cells.** Each variable, array element and struct member is a cell. A reference is another name for the same cell, and a pointer holds the cell it points to. This is how `swap(v[i], v[j])` and `*p = 9` work, and how use after `delete` is detected.
- **Errors for learners.** Mistakes such as an index out of bounds, division by zero or an infinite loop stop the program with a message in Romanian and a line number.

| Supported | Not supported yet |
|---|---|
| `int`, `long long`, `char`, `string`, `bool` | `float`, `double` |
| 1D arrays | matrices |
| `if`, `for`, `while`, `do-while`, `break`, `continue` | `switch` |
| functions, recursion, value / reference / array parameters | overloading, templates |
| structs, pointers, `new` / `delete` | class methods and constructors |

Lessons do not depend on the interpreter. Their steps are stored as JSON, so they can cover topics the playground cannot run yet.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Zod and Vitest. It is deployed on Vercel, with two serverless functions for anonymous analytics and lesson feedback.

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Generates the sitemap, type-checks, builds and pre-renders the lesson pages |
| `npm run test` | Runs the tests |
| `npm run lint` | Runs ESLint |
| `npm run validate-lessons` | Checks every lesson against the Zod schema |

No environment variables are needed for development. [KV_SETUP.md](KV_SETUP.md) explains how to store analytics and feedback in production.

## Project structure

```
api/              serverless functions (analytics, feedback)
public/lessons/   lesson content as JSON, indexed by manifest.json
scripts/          sitemap, pre-rendering, lesson validation
src/
  interpreter/    lexer, parser, interpreter
  graph/          graph algorithms
  visualizers/    code, memory, array and matrix views
  pages/          routes
  hooks/          state for lessons, playground and progress
  schemas/        Zod schemas
```

To add a lesson, create `public/lessons/{category}/{id}-v1.json`, add it to `manifest.json` and run `npm run validate-lessons`.
