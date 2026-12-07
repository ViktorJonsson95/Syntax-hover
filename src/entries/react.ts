// React / JSX syntax. Only used in .jsx and .tsx files.

import { Category, JSX_LANGUAGES, REACT_DOCS } from "./types";

export const reactCategory: Category = {
  id: "react",
  languages: JSX_LANGUAGES,
  entries: [
    {
      pattern: /<>|<\/>/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "Fragment `<> </>`",
          explanation:
            "Groups several elements without adding an extra element to the page. A component must return ONE root element, and a fragment lets you do that without a wrapping `<div>`.",
          example: `return (\n  <>\n    <Header />\n    <Main />\n  </>\n);`,
          docsUrl: `${REACT_DOCS}/reference/react/Fragment`,
        },
      ],
    },
    {
      // `{...props}` inside an opening tag on the same line
      pattern: /(?<=<[\w.]+\b[^>]*)\{\.\.\.[\w$.]+\}/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "Spread props `{...props}`",
          explanation: "Passes every property of the object as a separate prop to the component.",
          example: `<Button {...props} />\n// same as <Button label={props.label} onClick={props.onClick} ... />`,
          docsUrl: `${REACT_DOCS}/learn/passing-props-to-a-component`,
        },
      ],
    },
    {
      // `&&` followed by a JSX tag
      pattern: /&&(?=\s*\(?\s*<)/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "Conditional rendering with `&&`",
          explanation:
            "Renders the element only if the condition is true. Careful: if the left side is `0`, React renders a `0`. Use `count > 0 &&` instead of `count &&`.",
          example: `{isLoggedIn && <LogoutButton />}`,
          docsUrl: `${REACT_DOCS}/learn/conditional-rendering`,
        },
      ],
    },
    {
      // `?` followed by a JSX tag
      pattern: /\?(?=\s*\(?\s*<)/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "Conditional rendering with `? :`",
          explanation: "Renders one element or the other depending on the condition.",
          example: `{isLoading ? <Spinner /> : <UserList />}`,
          docsUrl: `${REACT_DOCS}/learn/conditional-rendering`,
        },
      ],
    },
    {
      // `prop={`
      pattern: /(?<=[\w-])=\{/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "JavaScript in a JSX prop `={ }`",
          explanation:
            "Curly braces switch from JSX back to JavaScript. Anything inside is evaluated, e.g. a variable, a function or an expression.",
          example: `<img src={user.avatarUrl} alt={user.name} />\n<button onClick={() => setOpen(true)}>Open</button>`,
          docsUrl: `${REACT_DOCS}/learn/javascript-in-jsx-with-curly-braces`,
        },
      ],
    },
    {
      pattern: /\{\{/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "Double curlies `{{ }}`",
          explanation:
            "Not special syntax: the outer `{ }` switches to JavaScript, the inner `{ }` is a normal object. Most common with `style`.",
          example: `<div style={{ color: "red", padding: 8 }} />`,
          docsUrl: `${REACT_DOCS}/learn/javascript-in-jsx-with-curly-braces`,
        },
      ],
    },
    {
      pattern: /\bkey(?==)/,
      languages: JSX_LANGUAGES,
      meanings: [
        {
          title: "`key` prop",
          explanation:
            "Required when rendering lists. Helps React know which item is which when the list changes. Use a stable id, not the array index.",
          example: `{users.map((user) => (\n  <UserRow key={user.id} user={user} />\n))}`,
          docsUrl: `${REACT_DOCS}/learn/rendering-lists`,
        },
      ],
    },
  ],
};
