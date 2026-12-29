---
app: md2docs
runbook: true
---
# Set up your computer for our web app

From an empty computer to the app in your browser. Choose your computer, and you only see what it needs.

## Install the tools

1. **Install the package manager.** It installs everything else.

   On a Mac with Apple Silicon:

   ```sh
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   eval "$(/opt/homebrew/bin/brew shellenv)"
   ```

   On a Mac with Intel:

   ```sh
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   eval "$(/usr/local/bin/brew shellenv)"
   ```

   On Windows: It is there already. Press **Done** if this shows a version, and else install *App Installer* from the Microsoft Store: `winget --version`

   On Linux: It is there already, and is called `apt` on Ubuntu and Debian.

   - If not: ask whoever looks after your computer whether you may install programs

2. **Install Git.**

   - Check: `git --version`

   On a Mac:

   ```sh
   brew install git
   ```

   On Windows:

   ```powershell
   winget install --id Git.Git -e
   ```

   On Linux:

   ```sh
   sudo apt-get update && sudo apt-get install -y git
   ```

   - Expect: `git --version` shows a number

3. **Install Node.js.**

   - Check: `node --version`

   On a Mac:

   ```sh
   brew install node
   ```

   On Windows:

   ```powershell
   winget install --id OpenJS.NodeJS.LTS -e
   ```

   On Linux:

   ```sh
   sudo apt-get install -y nodejs npm
   ```

   - Expect: `node --version` shows `v20` or later

4. **Open a new terminal.** Windows only finds new programs in terminals that were opened after they were installed.

   - Only on: Windows

## Get the app

1. **Copy the code to your computer.**

   ```sh
   git clone <REPOSITORY>
   ```

   - Expect: a new folder with the name of the repository

2. **Install what it needs.**

   ```sh
   cd <FOLDER>
   npm install
   ```

   - Expect: no line that begins with `npm error`
   - If not: go to step 1, the folder may be another one

3. **Start it.** It goes on running until you stop it.

   ```sh
   npm run dev
   ```

   - Expect: an address such as `http://localhost:5173`, which you can open
