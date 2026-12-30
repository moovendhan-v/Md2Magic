# Security

Please do not describe a security problem in a public issue.

Open the **Security** tab of this repository and choose **Report a vulnerability**. If that button is not there, open an issue that only says
you found a security problem, without any details, and you will be told where to send them.

Say what someone could do with it, and the steps to see it happen. Only test with your own files and servers.

The website always runs the latest commit of `main`, so fixes go there. Fixes to the command come with its next version.

## What matters most here

- Files come from other people. Nothing in them, or in the answer of an API, may run as code.
- A key typed into **Try it** must stay in the memory of the tab, and only go to the server it was typed for.
- The command must not read files outside of the project, whatever a `$ref` says.
