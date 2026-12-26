# Security

Please do not describe a security problem in a public issue.

Open the **Security** tab of this repository and choose **Report a vulnerability**. If that button is not there, open an issue that only says
you found a security problem, without any details, and you will be told where to send them.

Say what someone could do with it, and the steps to see it happen. Only test with your own account and your own repositories.

The website always runs the latest commit of `main`, so fixes go there. Problems in a single app belong in its own repository: [md2docs](https://github.com/moovendhan-v/md2Docs), [md2slides](https://github.com/moovendhan-v/md2-slides) or [md2arch](https://github.com/moovendhan-v/md2arcch).

## What matters most here

- The GitHub token of a user stays on the server. It must never reach a page, a log or browser storage.
- The browser only holds an httpOnly cookie with a random session id.
- One app must not be able to use the session of another.
