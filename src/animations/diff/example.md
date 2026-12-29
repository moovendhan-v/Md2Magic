## One line makes it safe

```diff login.ts
 const user = await find(name);
-if (password === user.password) {
+if (await verify(user.hash, password)) {
   startSession(user);
 }
```

@say This compares the password itself, so it has to be saved somewhere. Now it only compares a hash, and the password is never saved.
