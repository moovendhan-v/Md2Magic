---
app: md2video
title: How a sign-in works
music: calm
version: 1
---

# How a sign-in works

What happens after you press the button

@say You press sign in, and a moment later you are in. So what happened in between?

## Three places take part

- :monitor: Browser: Shows the page and keeps a cookie
- :server: Server: Checks who you are
- :database: Database: Remembers your session

@say Three places take part.
@say Your browser shows the page, and it keeps a small cookie.
@say The server checks who you are.
@say And the database remembers your session.

## Follow the request

```md2arch
diagram architecture
direction right

user "You" [icon: users]
app "Browser" [icon: web]
api "Server" [icon: nodejs]
db "Sessions" [icon: postgres]

1. user -> app : Sign in
2. app -> api : Name and password
3. api -> db : New session
4. api --> app : Cookie
```

@say Now let's follow one request.
@step 2: The browser sends your name and password to the server, over a safe connection.
@step 3: The server compares them, and writes down a new session.
@step 4: Then it answers with a cookie. From now on, that cookie says who you are.
@all: That's the whole way, and it takes less than a second.

## The cookie, up close

```http answer.http
HTTP/1.1 200 OK
Set-Cookie: session=8f2c91;
  HttpOnly;
  Secure;
  SameSite=Lax;
  Max-Age=7200
```

@say This is the cookie. It only holds a random number, never your password.
@say HTTP only means that no script on the page can read it.

## Where should a token live?

| | In the page | In the cookie |
| --- | --- | --- |
| A script can read it | Yes | No |
| Sent by itself | No | Yes |
| Ends by itself | No | Yes |

@say So, where should a token live?
@say In the page, any script can read it. In this cookie, none can.
@say The browser sends it by itself.
@say And it ends by itself, too.

## Think of a cloakroom

```md2slides
<!-- cols: 50 50 -->
^ Two answers
# A cloakroom ticket, or a passport

### Session
You get a number. The coat stays with them. To check it, they look it up.

> [!NOTE] Lose trust in someone? Take the coat off the hook.

|||

### Signed token
You carry everything yourself, with a stamp. Nobody has to look it up.

> [!NOTE] Lose trust in someone? The stamp is good until it ends.
```

@say A session is like a cloakroom ticket. You only carry a number, and the coat stays with them.
@say A signed token is more like a passport. You carry everything yourself.

## Gone after

**2 hours** and then you sign in again

@say Here, the session is gone after two hours. Then you simply sign in again.
