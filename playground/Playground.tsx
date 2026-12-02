// @ts-nocheck
// Hover playground for React (.tsx).
// React entries only work in .jsx/.tsx files.

// Hover `<>` and `</>` → fragment
export function Page() {
  return (
    <>
      <Header />
      <Main />
    </>
  );
}

// Hover `{...props}` → spread props (NOT the plain JS spread)
export function PrimaryButton(props: ButtonProps) {
  return <Button {...props} />;
}

// Hover `&&` → conditional rendering + logical AND (2 meanings)
// Hover `?` → conditional rendering + ternary (2 meanings)
export function Status({ isLoggedIn, isLoading }: StatusProps) {
  return (
    <div>
      {isLoggedIn && <LogoutButton />}
      {isLoading ? <Spinner /> : <UserList />}
    </div>
  );
}

// Hover `={` → JavaScript in a prop
// Hover `{{` → double curlies (also shows `={` meaning)
// Hover `key` → key prop
export function UserTable({ users }: { users: User[] }) {
  return (
    <ul style={{ padding: 0 }}>
      {users.map((user) => (
        <li key={user.id} onClick={() => select(user)}>
          {user.name}
        </li>
      ))}
    </ul>
  );
}

// Hover `<` in `useState<` → generics (TypeScript works in .tsx too)
// Hover `<` in `<div>` → nothing, a JSX tag is not generics
export function Counter() {
  const [count, setCount] = useState<number>(0);
  return <div>{count}</div>;
}
