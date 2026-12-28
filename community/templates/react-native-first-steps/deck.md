^ React Native
# You know React. Now it's on a phone
What is the same, and what isn't

---
^ From nothing
# On your phone in five minutes

:::terminal zsh
$ npx create-expo-app@latest pocket
$ cd pocket
$ npx expo start
› Scan the QR code to open the app
:::

Save a file, and the phone shows it. No Xcode needed for the first days.

---
^ No HTML
# New names for old friends

| On the web | On the phone |
|---|---|
| div | View |
| p, span, h1 | Text |
| button | Pressable |
| img | Image, with a size |
| A list with map | FlatList |

All text must be inside of Text. A loose word is an error.

---
^ Layout
# Flexbox, but standing up

```tsx Card.tsx {5-6}
<View style={s.card}>
  <Image source={{ uri: user.photo }} style={s.photo} />
  <Text>{user.name}</Text>
</View>
const s = StyleSheet.create({
  card: { flexDirection: "row", gap: 12, padding: 16 },
  photo: { width: 48, height: 48, borderRadius: 24 },
});
```

The direction is “column” from the start, and numbers have no px.

---
^ Long lists
# Only draw what is on the screen

```tsx Contacts.tsx {2|3|4}
<FlatList
  data={contacts}
  keyExtractor={(c) => c.id}
  renderItem={({ item }) => <Contact {...item} />}
/>
```

With map inside a ScrollView, a thousand rows are drawn at once.

---
^ An afternoon each, unless you know
# Things a browser did for you

:::cards style=iconLeft cols=2
- keyboard | The keyboard | It covers your field. Use KeyboardAvoidingView
- device-mobile | The notch | Keep out with safe areas
- arrow-u-up-left | The back button | Android has one, iPhones swipe
- wifi-slash | No network | Happens in every lift
:::

---
^ How it reaches people
# Two kinds of updates

| | Through the store | Over the air |
|---|---|---|
| Changes | Everything | JavaScript and pictures |
| Takes | Hours to days | Minutes |
| For | New native parts | A bug on Friday |

---
^ By the end of the week
# Small, but real

:::list style=check
- It runs on a real iPhone and a real Android phone
- Text grows when the phone's letters are set large
- It starts without a network, and says so
- A friend has it, through TestFlight or a test track
:::
