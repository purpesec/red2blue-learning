---
title: "Linux Fundamentals"
date: 2026-11-04 17:00:00 +0100
description: "A practical guide to Linux fundamentals, administration, networking, containers and security."
categories: [Learning, Fundamentos]
tags: [linux, fundamentals, administration, networking, red-team]
toc: true
media_subpath: /assets/img/posts/fundamentos-linux/
---

Linux is an open-source, Unix-like operating system kernel created by Linus Torvalds in 1991. Today, Linux forms the backbone of enterprise servers, cloud infrastructure, containerized environments, embedded systems, and security tooling. In Red Team Operations and penetration testing, mastering Linux internals, command-line interfaces, security controls, and system administration is fundamental for reconnaissance, situational awareness, lateral movement, and privilege escalation.

---

# Linux Structure
---

The Linux operating system is structured around modular layers, standard filesystem hierarchies, and core Unix design principles.

## History
* **1970**: Ken Thompson and Dennis Ritchie release Unix at AT&T Bell Laboratories.
* **1977**: The Berkeley Software Distribution (BSD) is developed; legal disputes with AT&T eventually limit BSD's commercial deployment.
* **1983**: Richard Stallman launches the GNU Project to create an entirely free Unix-like operating system and introduces the GNU General Public License (GPL).
* **1991**: Linus Torvalds develops the Linux kernel as a free alternative to MINIX. Combined with GNU utilities, it forms the GNU/Linux operating system.
* **Modern Era**: Over 600 active distributions exist, powering high-performance servers, mainframes, supercomputers, Android mobile devices, and security auditing distributions (such as Debian, Ubuntu, Kali Linux, and Parrot Security OS).

## Philosophy
The Unix/Linux philosophy emphasizes simplicity, modularity, and extensibility:

| Principle | Description |
|---|---|
| **Everything is a file** | Hardware devices, system memory, running processes, sockets, and storage are represented as file streams in the virtual filesystem. |
| **Small, single-purpose programs** | Each utility performs one specific function well (e.g., `grep` filters text, `wc` counts tokens). |
| **Program chaining (Pipes)** | Standard output (`STDOUT`) of one command seamlessly feeds into the standard input (`STDIN`) of another using pipes (`\|`). |
| **CLI over captive interfaces** | Text-based interfaces allow straightforward automation, scripting, and remote management over low-bandwidth channels. |
| **Plaintext configuration** | System configurations are stored in readable text files (e.g., `/etc/passwd`, `/etc/ssh/sshd_config`), allowing direct auditing and editing. |

## Components
| Component | Description |
|---|---|
| **Bootloader** | Code executed by firmware (BIOS/UEFI) to load the kernel into memory (e.g., GRUB). |
| **OS Kernel** | Core interface managing CPU, memory allocation, and peripheral I/O subsystems. |
| **Daemons** | Background services initialized during boot or on-demand (e.g., `systemd`, `sshd`, `cron`). |
| **OS Shell** | Command language interpreter processing user commands (e.g., Bash, Zsh, Sh). |
| **Display Server** | Graphical rendering subsystem (X11, Wayland). |
| **Desktop Environment** | GUI interface combining a window manager and core apps (GNOME, XFCE, KDE, MATE). |
| **Utilities** | Core system binaries and applications (`coreutils`, network tools, text processors). |

## Linux Architecture
Linux operates in two primary execution modes: **User Space** and **Kernel Space**.

| Layer | Function |
|---|---|
| **Hardware** | Physical hardware (CPU, RAM, Disks, Network Interfaces). |
| **Kernel** | Manages hardware virtualization, process scheduling, memory isolation, and system calls. |
| **Shell** | Command interpreter allowing interaction with the kernel via system calls. |
| **System Utilities** | Binaries and libraries exposing OS functionality to users and applications. |

## File System Hierarchy
Linux organizes directories in a single unified tree following the **Filesystem Hierarchy Standard (FHS)**:

![Diagram of Linux file system hierarchy](module-18-001.png)

| Path | Description |
|---|---|
| `/` | **Root directory**: Base of the entire filesystem tree. |
| `/bin` | Essential command binaries available for all users in single-user and multi-user modes. |
| `/boot` | Static bootloader files, Linux kernel executable (`vmlinuz`), and initramfs images. |
| `/dev` | Device nodes representing hardware interfaces and special devices (e.g., `/dev/sda`, `/dev/urandom`, `/dev/shm`). |
| `/etc` | System-wide host-specific configuration files and startup scripts. |
| `/home` | User home directories for personal files and settings. |
| `/lib` | Shared libraries required by binaries in `/bin` and `/sbin`, and kernel modules. |
| `/media` | Mount points for removable media (USB drives, CD-ROMs). |
| `/mnt` | Temporarily mounted external filesystems. |
| `/opt` | Add-on application software packages and third-party tools. |
| `/root` | Home directory of the administrative `root` superuser. |
| `/sbin` | Essential system administration binaries (e.g., `iptables`, `fdisk`, `reboot`). |
| `/tmp` | Temporary storage directory; cleanup on reboot depends on system configuration. |
| `/usr` | Secondary hierarchy for user utilities, libraries, and documentation (`/usr/bin`, `/usr/share`). |
| `/var` | Variable data files: logs (`/var/log`), spools, mailbox directories, and cached data. |

---

# Linux Distributions
---

A Linux distribution (distro) combines the Linux kernel with package managers, core utilities, system software, and default configurations.

* **Debian Family**: Renowned for stability and adherence to open-source standards. Uses `.deb` packages and the `APT` / `dpkg` package management ecosystem. Includes **Debian**, **Ubuntu**, **Kali Linux**, and **Parrot OS**.
* **Red Hat Family**: Focused on enterprise reliability. Uses `.rpm` packages with `dnf` / `yum` package managers. Includes **Red Hat Enterprise Linux (RHEL)**, **Fedora**, **CentOS Stream**, and **Rocky Linux**.
* **Arch Family**: Rolling-release distributions focused on minimalism and user control. Uses the `pacman` package manager. Includes **Arch Linux** and **Manjaro**.
* **SUSE Family**: Enterprise-grade platforms featuring the `Zypper` manager and YaST administration tooling.

## Debian
Debian is among the oldest and most influential distributions. It provides three main branches: *Stable*, *Testing*, and *Unstable* (Sid). Debian-based operating systems are standard choices in security operations due to extensive hardware support, predictable package repositories, and widespread documentation.

---

# Introduction to Shell
---

The shell is a command-line interpreter that reads user inputs, translates them into system calls executed by the kernel, and returns output.

A terminal presents a prompt for entering commands and displays their results; the shell interprets the commands.

![Generic terminal prompt and command output](module-18-003.svg)

## Terminal Emulators
A terminal emulator is the graphical program that opens a window allowing access to the text shell. Popular emulators include:
* **GNOME Terminal**: Default in GNOME environments.
* **Terminator**: Supports window splitting and broadcasting commands across multiple panes.
* **Alacritty / Kitty**: GPU-accelerated emulators built for high rendering performance.
* **XFCE Terminal / Tilix**: Lightweight and resource-friendly alternatives.

A terminal multiplexer such as `tmux` can split a window into multiple panes, each with its own shell and working directory.

![Terminal multiplexer with multiple panes](module-18-002.png)

## Shell
Common shells in Unix systems:
* **Bash (Bourne Again Shell)**: Standard default across most Linux distributions.
* **Zsh (Z Shell)**: Highly customizable interactive shell with advanced tab-completion.
* **Sh**: Original POSIX Bourne shell standard, lightweight and commonly used in startup scripts.


---

# Prompt Description
---

The shell prompt informs the user who is logged in, the host system, and the current directory:

```shell
username@hostname:current_directory$
```

The character terminating the prompt indicates privilege level:

#### Unprivileged - User Shell Prompt
The dollar sign (`$`) designates a standard unprivileged user session:
```shell
user@linux:~$
```

#### Privileged - Root Shell Prompt
The hash sign (`#`) designates a superuser (`root`) session:
```shell
root@linux:~#
```

The appearance is configured by the `PS1` environment variable. Common formatting escapes include:

| Escape | Value |
|---|---|
| `\u` | Current username |
| `\h` / `\H` | Short hostname / Full FQDN |
| `\w` / `\W` | Full current path / Basename of current directory |
| `\d` | Current date |
| `\t` / `\T` | Current time (24h / 12h) |
| `\$` | Displays `#` if effective UID is 0, else `$` |

During security engagements, customizing `PS1` to display timestamps and execution directories ensures accurate audit trails and note-taking.

---

# Getting Help
---

Linux systems provide integrated reference documentation for every standard binary and configuration file.

#### First Command:
```shell
ls
```
Lists directory contents.

#### Syntax - man:
```shell
man <command>
```
Manual pages are organized by numbered sections:
1. Executable programs or shell commands
2. System calls (kernel functions)
3. Library calls
4. Special files (devices in `/dev`)
5. File formats and conventions (e.g., `/etc/passwd`)
8. System administration commands

#### Example:
```shell
man ls
```
Press `/` to search, `n` for next match, and `q` to exit.

#### Syntax - Help Flags:
```shell
<command> --help
<command> -h
```

#### Example:
```shell
ls --help
curl -h
```

#### Syntax - apropos:
Searches manual page short descriptions for keyword matches:
```shell
apropos <keyword>
```

#### Example:
```shell
apropos sudo
```

Online utility for dissecting complex syntax: [explainshell.com](https://explainshell.com/).

---

# System Information
---

Gathering system information is the first step in host situational awareness and internal reconnaissance.

| Command | Function |
|---|---|
| `whoami` | Displays current active username. |
| `id` | Prints real and effective user ID (UID), group ID (GID), and group memberships. |
| `hostname` | Displays or sets the system's network hostname. |
| `uname` | Displays kernel name, hardware architecture, and OS details. |
| `pwd` | Prints the absolute path of the current working directory. |
| `ip` / `ifconfig` | Shows or configures network interfaces, IP addresses, and routes. |
| `netstat` / `ss` | Investigates active network sockets, listening ports, and connections. |
| `ps` | Displays currently executing processes and process IDs (PIDs). |
| `who` | Shows all currently logged-in users. |
| `env` | Prints all environment variables exported in the current session. |
| `lsblk` | Lists storage block devices and their mount points. |
| `lsof` | Lists open files and network sockets opened by processes. |
| `lspci` / `lsusb` | Lists PCI and USB hardware devices. |

## Logging In via SSH
Secure Shell (`SSH`) provides encrypted remote command-line access over port 22:
```shell
ssh user@192.168.1.50
```

#### Hostname
```shell
hostname
```

#### Whoami
```shell
whoami
```

#### Id
```shell
user@linux:~$ id
uid=1000(user) gid=1000(user) groups=1000(user),27(sudo),4(adm),108(lxd),999(docker)
```
*Security Significance*: Group memberships indicate potential privilege escalation avenues:
* **sudo**: Direct root command execution with password authentication.
* **adm**: Read access to system logs in `/var/log`.
* **docker / lxd**: Group members can create privileged containers mounting host filesystems, enabling immediate root escalation.

#### Uname
```shell
uname -a
Linux target 5.15.0-88-generic #98-Ubuntu SMP Mon Oct 2 15:18:56 UTC 2023 x86_64 GNU/Linux
```

#### Uname to Obtain Kernel Release
```shell
uname -r
5.15.0-88-generic
```
Cross-referencing the kernel version against vulnerability databases (e.g., Exploit-DB, GitHub advisories) identifies unpatched local privilege escalation exploits.

## Lab Practice Guidelines
Practice commands within an isolated virtual machine or container. Create filesystem snapshots before testing destructive operations, administrative commands, or services.

---

# Navigation
---

Filesystem navigation relies on specifying paths either **absolutely** (starting from root `/`) or **relatively** (starting from the current directory).

```shell
user@linux:~$ pwd
/home/user

user@linux:~$ ls
Desktop  Documents  Downloads  Music  Pictures  Public  Templates  Videos

user@linux:~$ ls -l
total 32
drwxr-xr-x 2 user users 4096 Nov 13 17:37 Desktop
drwxr-xr-x 2 user users 4096 Nov 13 17:34 Documents
drwxr-xr-x 3 user users 4096 Nov 15 03:26 Downloads
```

### Directory Listing Breakdown (`ls -l`):
| Column | Example | Description |
|---|---|---|
| 1 | `drwxr-xr-x` | File type (`d` directory, `-` file, `l` link) and permission bits. |
| 2 | `2` | Hard link count. |
| 3 | `user` | File owner user. |
| 4 | `users` | File owner group. |
| 5 | `4096` | Size in bytes. |
| 6 | `Nov 13 17:37` | Last modification date and time. |
| 7 | `Desktop` | File or directory name. |

### Essential Navigation Commands:
```shell
ls -la              # List all files including hidden dotfiles (.bashrc, .ssh)
cd /var/log         # Move to absolute directory
cd ..               # Move up one parent directory
cd -                # Return to previous working directory
cd ~                # Return to current user's home directory
```

*Red Team Note*: `/dev/shm` is typically backed by tmpfs; its contents may be written to swap and should not be assumed invisible or confined to RAM.

---

# Working with Files and Directories
---

Manipulating files and directories directly through the terminal is faster and more scriptable than GUI file management.

## Create, Move, and Copy
#### Syntax - touch:
```shell
touch <filename>
```
Creates an empty file or updates the access and modification timestamps of an existing file.

#### Syntax - mkdir:
```shell
mkdir <directory_name>
mkdir -p path/to/nested/directory   # -p creates parent directories recursively
```

#### Syntax - mv:
```shell
mv <source> <destination>
```
Used for both moving files and renaming them:
```shell
mv oldname.txt newname.txt          # Rename
mv file.txt /tmp/                   # Move to another directory
```

#### Syntax - cp:
```shell
cp <source> <destination>
cp -r <source_directory> <destination>   # -r copies directories recursively
```

#### Syntax - rm:
```shell
rm <filename>
rm -rf <directory>                  # -r recursive, -f ignore prompts and non-existent files
```

## Editing Files
Text editors are required when modifying configuration files, writing exploitation scripts, or reviewing data.

#### Nano Editor
Nano is an intuitive, modeless command-line editor:
```shell
nano /path/to/file.txt
```
Key shortcuts:
* `Ctrl + O`: Write out (save file).
* `Ctrl + X`: Exit editor.
* `Ctrl + W`: Search for text string.
* `Ctrl + K`: Cut current line.
* `Ctrl + U`: Paste (uncut) line.

## VIM
Vim (Vi IMproved) is a highly efficient modal text editor present on virtually all Unix-based systems.

#### Modes in Vim:
1. **Normal Mode**: Default mode for navigation and manipulation.
2. **Insert Mode**: Entered by pressing `i` (insert before cursor), `a` (append after cursor), or `o` (open new line below).
3. **Command Mode**: Entered by typing `:` from Normal mode.
4. **Visual Mode**: Entered by pressing `v` (character select) or `V` (line select).

#### Core Navigation and Commands:
* `h`, `j`, `k`, `l`: Left, Down, Up, Right cursor movement.
* `w` / `b`: Forward / Backward one word.
* `0` / `$`: Start / End of current line.
* `gg` / `G`: Jump to first / last line of file.
* `dd`: Delete (cut) current line.
* `yy`: Yank (copy) current line.
* `p`: Paste buffer below cursor.
* `/pattern`: Search forward for pattern (`n` for next match).
* `:w`: Write/save changes.
* `:q`: Quit.
* `:wq` or `:x`: Save changes and quit.
* `:q!`: Force quit discarding unsaved changes.

#### VimTutor:
Run `vimtutor` in the shell for an interactive built-in 30-minute tutorial.

---

# Find Files and Directories
---

Finding sensitive configurations, stored credentials, and binaries is critical during reconnaissance and privilege escalation assessments.

## Which
Searches directories configured in the user's `$PATH` variable to locate executable binaries:
```shell
which python3
/usr/bin/python3
```

## Find
The `find` command recursively searches directory trees matching specific criteria:

```shell
find [path] [expression] [action]
```

Common search parameters:
```shell
find /etc -name "shadow" 2>/dev/null                    # Search by exact name
find /var/www -iname "*.php"                            # Case-insensitive extension search
find / -type f -perm -4000 2>/dev/null                 # Find SUID binaries (privesc vector)
find / -type f -perm -2000 2>/dev/null                 # Find SGID binaries
find /var/log -type f -size +50M                        # Find files larger than 50 Megabytes
find /home -mtime -2                                    # Files modified within last 48 hours
find /tmp -user root                                    # Files owned by user root
```
*Red Team Practice*: Review or save STDERR to identify inaccessible paths. Suppressing it with `2>/dev/null` hides errors and may conceal incomplete results.

## Locate
`locate` performs near-instant searches by querying a pre-compiled index database (`/var/lib/mlocate/mlocate.db`):
```shell
locate sshd_config
```
Update the internal database manually using:
```shell
sudo updatedb
```

---

# File Descriptors and Redirections
---

Unix assigns every I/O stream a numerical **File Descriptor (FD)** managed by the kernel:

| FD | Standard Stream | Default Device |
|---|---|---|
| **0** | `STDIN` (Standard Input) | Keyboard |
| **1** | `STDOUT` (Standard Output) | Terminal Screen |
| **2** | `STDERR` (Standard Error) | Terminal Screen |

With `cat` running without a filename, typed input is read from STDIN and echoed to STDOUT; `Ctrl+D` ends the terminal input.

![Cat reading standard input and echoing standard output](module-18-013.svg)

A search can produce matching paths on STDOUT and permission errors on STDERR, even though both normally appear in the terminal.

![Find displaying standard output and standard error](module-18-012.svg)

#### Redirect STDOUT to a File (`>`):
Overwrites destination file:
```shell
find /etc -name "*.conf" > conf_files.txt
```

The following example discards errors and writes the matching path to `results.txt`, which can then be read with `cat`.

![Standard output redirected to a results file](module-18-010.svg)

#### Redirect STDOUT and Append to a File (`>>`):
Appends output without overwriting:
```shell
echo "127.0.0.1 target.local" >> /etc/hosts
```

Unlike `>`, `>>` preserves existing file contents and appends the new results.

![Search results appended to an existing file](module-18-007.svg)

#### Redirect STDERR to a File:
```shell
find /etc -name shadow 2> errors.log
```

#### Discard Errors:
```shell
find /etc -name shadow 2>/dev/null
```

`/dev/null` discards STDERR while leaving STDOUT visible; this hides errors rather than resolving them.

![Standard error redirected to the null device](module-18-011.svg)

#### Redirect STDOUT and STDERR to Separate Files:
```shell
find /etc -name shadow 1> results.txt 2> errors.txt
```

Each descriptor can be directed to a different file, separating matches from permission errors.

![Standard output and standard error redirected separately](module-18-009.svg)

#### Redirect Both Streams to a Single File:
```shell
command &> output.txt
command > output.txt 2>&1
```

#### Redirect STDIN (`<`):
```shell
cat < input.txt
```

The shell opens the file as the command's standard input; `cat` then prints its contents.

![File redirected to standard input](module-18-008.svg)

#### Redirect STDIN Stream via Heredoc (`<<`):
Writes multi-line blocks into files without interactive editors:
```shell
cat << 'EOF' > payload.sh
#!/bin/bash
id
whoami
EOF
```

A heredoc supplies input until a line containing the chosen delimiter (`EOF` here); output can simultaneously be redirected to a file.

![Here-document saved to a file](module-18-006.svg)

#### Pipes (`|`):
Connects `STDOUT` of the preceding command directly into `STDIN` of the next:
```shell
find /etc -name "*.conf" 2>/dev/null | grep systemd | wc -l
```

First, `find` searches for configuration files and `grep` keeps paths containing `systemd`:

![Find results filtered by grep](module-18-005.svg)

Adding `wc -l` counts the filtered lines; the result depends on the system.

![Filtered results counted with wc](module-18-004.svg)

---

# Filter Contents
---

Stream filters allow extraction, transformation, and analysis of plaintext information.

## More & Less
Terminal pagers for reading lengthy outputs screen-by-screen:
```shell
more /var/log/syslog    # Space to advance, Enter for next line, q to quit
less /var/log/syslog    # Supports bidirectional navigation, PageUp/PageDown, and / pattern search
```

## Head & Tail
View the start or end of files:
```shell
head -n 20 /etc/passwd       # View first 20 lines
tail -n 20 /var/log/auth.log # View last 20 lines
tail -f /var/log/syslog      # Real-time continuous stream of newly appended lines
```

## Sort
Sorts lines alphabetically or numerically:
```shell
sort names.txt               # Alphabetical sort
sort -n numbers.txt          # Numerical sort
sort -u list.txt             # Sort and remove duplicates
sort -k3 -n -t: /etc/passwd  # Sort /etc/passwd numerically by 3rd column (UID)
```

## Grep
Global Regular Expression Print (`grep`) searches for lines matching patterns:
```shell
grep "bash" /etc/passwd
grep -i "error" /var/log/syslog      # -i Case-insensitive
grep -v "nologin" /etc/passwd        # -v Invert match (exclude matches)
grep -r "password" /var/www/html/    # -r Recursive search through directories
grep -n "root" /etc/group            # -n Show line numbers
grep -E "(admin|root)" /etc/passwd   # -E Extended regular expressions
grep -o -E '[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}' access.log # Extract IPs
```

## Cut
Extracts selected delimiter-separated fields:
```shell
cut -d: -f1 /etc/passwd              # Extract usernames (field 1 using ':' delimiter)
cut -d: -f1,3,7 /etc/passwd          # Extract username, UID, and default shell
```

## Tr
Translates or deletes single characters from `STDIN`:
```shell
cat file.txt | tr 'a-z' 'A-Z'        # Convert lowercase to uppercase
cat /etc/passwd | tr ':' ' '         # Replace colons with spaces
cat text.txt | tr -d '\r'            # Strip Windows carriage returns (CRLF to LF)
```

## Column
Formats text into clean, tabular columns:
```shell
cat /etc/passwd | tr ':' ' ' | column -t
```

## Awk
A powerful pattern processing and data manipulation language:
```shell
awk -F: '{print $1, $3}' /etc/passwd          # Print fields 1 and 3 using ':' separator
awk -F: '$3 >= 1000 {print $1, $3}' /etc/passwd # Filter users with UID >= 1000
awk '{print $NF}' access.log                  # Print the last column ($NF)
```

## Sed
Stream editor for parsing and transforming text streams:
```shell
sed 's/find/replace/g' file.txt               # Substitute all occurrences in output
sed -i 's/old/new/g' config.cfg               # -i In-place replacement inside file
sed '/^#/d' /etc/ssh/sshd_config              # Delete all lines starting with '#'
sed '/^$/d' file.txt                          # Delete empty lines
```

## Wc
Word count utility:
```shell
wc -l /etc/passwd    # Count total lines
wc -w document.txt   # Count total words
wc -c binary.dat     # Count total bytes
```

## Practice Pipelines
Combining filters into actionable security extraction commands:
```shell
# List active non-system interactive users and their login shells:
cat /etc/passwd | grep -E -v "(nologin|false)" | awk -F: '$3 >= 1000 {print $1, $3, $7}' | column -t

# Extract unique IP addresses from web server access log sorted by hit frequency:
awk '{print $1}' /var/log/apache2/access.log | sort | uniq -c | sort -nr
```

---

# Regular Expressions
---

Regular expressions (RegEx) define search patterns for string parsing and validation.

### Common Metacharacters:
| Character | Match |
|---|---|
| `.` | Matches any single character except newline. |
| `^` | Anchors match to the start of a line. |
| `$` | Anchors match to the end of a line. |
| `*` | Matches 0 or more occurrences of preceding token. |
| `+` | Matches 1 or more occurrences of preceding token. |
| `?` | Matches 0 or 1 occurrence of preceding token. |
| `[abc]` | Matches any character enclosed in brackets. |
| `[^abc]`| Negated bracket: matches any character not listed. |
| `[0-9]` / `[a-zA-Z]` | Character ranges. |
| `{n,m}` | Matches between `n` and `m` occurrences. |

## Grouping
Parentheses `()` group characters into sub-expressions, enabling quantification or logical operators.

### Grouping Operators
#### OR Operator (`|`):
```shell
grep -E "(root|www-data|database)" /etc/passwd
```

#### AND Operator:
Chain filters to match both terms in either order:
```shell
grep "User" /etc/ssh/sshd_config | grep "Permit"
grep -E "User.*Permit" /etc/ssh/sshd_config  # Only matches User before Permit
```

---

# Permission Management
---

Linux enforces Discretionary Access Control (DAC) via three permission bits assigned across three entity tiers:

```
-rwxr-xr--  1 user group  4096 Nov 13 17:37 script.sh
  ^^^               User (Owner) permissions: read, write, execute
     ^^^            Group permissions: read, execute
        ^^^         Others permissions: read only
```

### Permission Types:
| Bit | File Meaning | Directory Meaning | Numeric Value |
|---|---|---|---|
| **r** (Read) | Read file contents | List entries inside directory (`ls`) | 4 |
| **w** (Write) | Modify or overwrite file | Create, rename, or delete files inside | 2 |
| **x** (Execute) | Execute file as program/script | Traverse into directory (`cd`) | 1 |

## Change Permissions (`chmod`)
Can be set using **Symbolic mode** or **Octal numeric mode**:

#### Symbolic Mode:
* Entities: `u` (user), `g` (group), `o` (others), `a` (all).
* Operators: `+` (add), `-` (remove), `=` (set exact).
```shell
chmod u+x script.sh       # Add execute permission for owner
chmod go-w script.sh      # Remove write from group and others
chmod a+r document.txt    # Grant read to everyone
```

#### Octal Mode:
Sums the numeric values for each entity:
```shell
chmod 755 script.sh       # rwxr-xr-x (User=7, Group=5, Others=5)
chmod 644 config.txt      # rw-r--r-- (User=6, Group=4, Others=4)
chmod 600 id_rsa          # rw------- (Private key protection)
```

## Change Owner (`chown`)
Modifies the file owner and owning group:
```shell
chown user:group file.txt
chown -R www-data:www-data /var/www/html/   # Recursive ownership change
chgrp admin file.txt                        # Change group ownership only
```

## SUID & SGID
Special permission bits modifying the execution context:

#### SUID (Set User ID - `4000` / `s`):
When an executable with SUID runs, it executes with the privileges of the **file owner**, not the invoking user:
```shell
chmod u+s /usr/local/bin/custom_binary
# Represented in ls -l as: -rwsr-xr-x
```
*Security Significance*: Standard system binaries like `/usr/bin/passwd` require SUID to write to `/etc/shadow`. Any misconfigured or custom SUID binary owned by root is a high-priority vector for privilege escalation.

#### SGID (Set Group ID - `2000` / `s`):
* On files: Executes with the privileges of the owning group.
* On directories: Any newly created file inside automatically inherits the group of the parent directory.
```shell
chmod g+s /shared/directory/
# Represented in ls -l as: drwxr-sr-x
```

## Sticky Bit (`1000` / `t`)
Applied to directories shared by multiple users (such as `/tmp`):
```shell
chmod +t /tmp
# Represented in ls -l as: drwxrwxrwt
```
The sticky bit does not grant access. Subject to normal directory permissions, only the file owner, directory owner, or a suitably privileged process can delete or rename an entry.

---

# User Management
---

User and group configurations are managed through core authentication files:
* `/etc/passwd`: Account metadata (Username:PasswordPlaceholder:UID:GID:Comment:Home:Shell).
* `/etc/shadow`: Cryptographic password hashes and account expiration policies (read-accessible only by root).
* `/etc/group`: Group names and group memberships.

### User Administration Commands:
```shell
sudo useradd -m -s /bin/bash newuser       # Create user with home directory and bash shell
sudo passwd newuser                        # Set user password
sudo groupadd security                     # Create a new group
sudo usermod -aG security newuser          # Append user to a secondary group
sudo userdel -r newuser                    # Delete user and remove their home directory
```

Membership in `sudo` or `docker` can grant root-equivalent access; assign these groups only to authorized administrators.

#### Execution as another user:
```shell
su - newuser        # Switch user and initialize full login environment
sudo <command>      # Execute command with root privileges per /etc/sudoers
sudo -l             # List permitted and forbidden commands for the current user
```
*Red Team Audit*: Running `sudo -l` immediately exposes misconfigurations (such as `NOPASSWD` binaries) cataloged in GTFOBins that allow immediate root escalation.

---

# Package Management
---

Package managers automate the retrieval, installation, dependency resolution, updating, and removal of software packages.

#### Advanced Package Manager (APT)
The standard package management framework for Debian-based distributions. Repositories are defined in `/etc/apt/sources.list` and `/etc/apt/sources.list.d/`:

```shell
sudo apt update                         # Synchronize package indexes from repositories
apt-cache search <keyword>              # Query local package cache offline
apt-cache show <package_name>           # Display package version and dependency details
sudo apt install -y <package_name>      # Download and install package and dependencies
sudo apt upgrade -y                     # Upgrade all installed packages to latest versions
sudo apt remove <package_name>          # Remove package while preserving configuration files
sudo apt purge <package_name>           # Remove package and purge configuration files
sudo apt autoremove -y                  # Remove orphan packages no longer required
```

## Git
Version control software used to clone, maintain, and audit software repositories:
```shell
git clone https://github.com/example/tool.git   # Download repository
cd tool
git pull                                         # Fetch and merge updates
```

A repository page provides a clone URL that can be passed to `git clone` to create a local copy.

![Repository page showing a Git clone URL](module-18-014.png)

## DPKG
Low-level package manager handling standalone `.deb` archives:
```shell
sudo dpkg -i package.deb     # Install local package
dpkg -l                      # List all installed packages
dpkg -L <package_name>       # List all files installed by a specific package
sudo dpkg -r <package_name>  # Remove installed package
sudo apt -f install          # Resolve and install missing dependencies flagged by dpkg
```

---

# Service and Process Management
---

Background services (daemons) handle network services, scheduled tasks, and hardware interactions.

#### System Services
Core services initialized during early boot (e.g., `systemd-journald`, `udev`).

#### User-Installed Services
Services installed by administrators (e.g., `apache2`, `nginx`, `ssh`, `mysql`).

## Systemctl
`systemctl` manages the `systemd` system and service manager:
```shell
sudo systemctl start <service>          # Start service
sudo systemctl stop <service>           # Stop service
sudo systemctl restart <service>        # Restart service
sudo systemctl reload <service>         # Reload configuration without terminating service
sudo systemctl status <service>         # Check runtime status, PID, and recent log entries
sudo systemctl enable <service>         # Configure service to auto-start at boot
sudo systemctl disable <service>        # Prevent service from auto-starting at boot
systemctl list-units --type=service     # List active service units
```

## Kill a Process
Every process running in Linux is identified by a unique **Process ID (PID)**.

#### Inspecting Processes:
```shell
ps aux           # Detailed view of all running processes across all users
ps -ef           # Full standard format listing
top / htop       # Dynamic interactive process viewer
pgrep <name>     # Look up PID of a process by name
```

#### Signals and Termination:
| Signal Number | Signal Name | Description |
|---|---|---|
| **1** | `SIGHUP` | Hangup / Reload process configuration. |
| **2** | `SIGINT` | Interrupt from keyboard (`Ctrl + C`). |
| **9** | `SIGKILL` | Unconditional immediate termination (cannot be caught or ignored). |
| **15** | `SIGTERM` | Graceful termination request (default). |

```shell
kill 1234            # Send SIGTERM (15) to PID 1234
kill -9 1234         # Send SIGKILL (9) to force kill PID 1234
killall apache2      # Terminate all processes named apache2
pkill -f python3     # Kill processes matching pattern
```

## Background and Foreground Processes
Processes can run interactively or detached in the background:
```shell
python3 -m http.server 8000 &     # Append '&' to spawn process in the background
```

#### Job Control:
* Press `Ctrl + Z`: Suspends current foreground process (`SIGTSTP`).
* `jobs`: Lists suspended and background jobs in current shell.
* `bg %1`: Resumes job 1 in the background.
* `fg %1`: Brings job 1 back to the foreground.

## Execute Multiple Commands
Commands can be chained on a single line using operators:
```shell
command1 ; command2     # Unconditional: executes command2 after command1 completes
command1 && command2    # Logical AND: executes command2 only if command1 succeeds (exit code 0)
command1 || command2    # Logical OR: executes command2 only if command1 fails (non-zero exit code)
command1 | command2     # Pipe: feeds STDOUT of command1 to STDIN of command2
```

---

# Task Scheduling
---

Task scheduling automates the execution of administrative scripts, maintenance routines, and telemetry.

## Systemd Timers
Modern alternative to cron jobs managed natively by systemd. Each timer consists of a `.timer` unit and a paired `.service` unit.

#### Timer Definition (`/etc/systemd/system/mytimer.timer`):
```ini
[Unit]
Description=Runs custom backup service every day

[Timer]
OnCalendar=*-*-* 02:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

#### Service Definition (`/etc/systemd/system/mytimer.service`):
```ini
[Unit]
Description=Custom Backup Script

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup.sh
```

#### Managing Timers:
```shell
sudo systemctl daemon-reload
sudo systemctl enable --now mytimer.timer
systemctl list-timers
```

## Cron
The traditional Unix daemon for executing periodic background jobs.

#### Crontab Format:
```
* * * * * <command_to_execute>
│ │ │ │ │
│ │ │ │ └─── Day of Week (0 - 6, Sunday=0)
│ │ │ └────── Month (1 - 12)
│ │ └──────── Day of Month (1 - 31)
│ └────────── Hour (0 - 23)
└──────────── Minute (0 - 59)
```

#### Crontab Management:
```shell
crontab -e      # Edit user's crontab configuration
crontab -l      # List scheduled jobs for current user
crontab -r      # Remove all jobs for current user
sudo crontab -u username -e   # Edit specific user's crontab as root
```

#### System-Wide Cron Directories:
* `/etc/crontab`: System-wide tasks file specifying username.
* `/etc/cron.d/`: Modular crontab files.
* `/etc/cron.hourly/`, `/etc/cron.daily/`, `/etc/cron.weekly/`, `/etc/cron.monthly/`.

*Red Team Note*: Insecure file permissions on scripts referenced in cron jobs or writable cron directories allow unprivileged users to overwrite tasks and execute code as root when the job runs.

## Systemd vs. Cron
| Feature | Cron | Systemd Timers |
|---|---|---|
| **Configuration** | Simple single-line entries in crontab | Dual unit files (`.timer` and `.service`) |
| **Precision** | Minute-level granularity | Millisecond-level granularity |
| **Logging** | Basic syslog logging | Granular logging via `journalctl -u service` |
| **Catch-up Execution** | Requires `anacron` for missed runs | Built-in via `Persistent=true` |
| **Resource Control** | None | Full support for cgroups (CPU, RAM throttling) |

---

# Network Services
---

Linux supports enterprise network servers across remote management, file sharing, and web hosting.

## SSH (OpenSSH)
Secure encrypted remote management service.
```shell
sudo apt install openssh-server -y
sudo systemctl enable --now ssh
```
Configuration file: `/etc/ssh/sshd_config`. Recommended hardening parameters:
```ini
Port 2222
PermitRootLogin no
PasswordAuthentication no
```
Before disabling password authentication, verify key-based login, the effective SSH configuration, firewall access, and an alternate recovery path. Client connection:
```shell
ssh -p 2222 user@192.168.1.100
ssh -p 2222 -i ~/.ssh/id_rsa user@192.168.1.100  # Connect using private key
```

## NFS (Network File System)
Protocol for mounting remote directories over the network.

#### Server Setup:
```shell
sudo apt install nfs-kernel-server -y
sudo mkdir -p /srv/nfs/share
sudo chown nobody:nogroup /srv/nfs/share
```
Define exports in `/etc/exports`:
```
/srv/nfs/share 192.168.1.0/24(rw,sync,no_subtree_check)
```
Reload exports:
```shell
sudo exportfs -a
sudo systemctl restart nfs-kernel-server
```

*Red Team Privilege Escalation Alert*: The NFS export option `no_root_squash` allows a client connecting as root to retain root ownership of files created on the share. An attacker with root on the client can upload an SUID binary (`chmod +s`) and execute it on the server to achieve root privileges.

#### Client Mount:
```shell
sudo mount -t nfs 192.168.1.50:/srv/nfs/share /mnt/nfs/
showmount -e 192.168.1.50                       # Query exports available on remote host
```

## Web Server
#### Apache2:
```shell
sudo apt install apache2 -y
sudo systemctl enable --now apache2
```
* Web root: `/var/www/html/`
* Listening ports configuration: `/etc/apache2/ports.conf`
* Virtual hosts configuration: `/etc/apache2/sites-available/`



#### Python Quick HTTP Server:
Serve the current directory for local testing; binding to all interfaces would expose its files to the network:
```shell
python3 -m http.server 8080 --bind 127.0.0.1
```

## VPN (OpenVPN)
Encrypted point-to-point network tunnel:
```shell
sudo apt install openvpn -y
sudo openvpn --config client.ovpn
```

---

# Working with Web Services
---

Security testing requires programmatic interaction with HTTP APIs, web applications, and remote assets.

After starting Apache, visiting `http://localhost` normally displays its default page, confirming that the server responds on HTTP port 80. Replace the default page with the intended content when deploying a site.

![Apache default page confirming the web server is responding](module-18-016.png)

## CURL
Command-line tool for transferring data with URLs supporting numerous protocols:
```shell
curl -s http://example.com                       # Silent retrieval
curl -i http://example.com                       # Include HTTP response headers
curl -I http://example.com                       # Fetch HEAD headers only
curl -v https://example.com                      # Verbose connection and TLS handshake
curl -k https://example.com                      # Disable certificate verification: controlled tests only
curl -o file.zip https://example.com/file.zip    # Save to local file
curl -X POST -d "query=example" https://example.com/search # Send POST data
curl -H "Accept: application/json" https://example.com/api # Custom HTTP header
curl -u admin https://example.com/auth            # HTTP Basic Authentication; prompt for password
curl -x http://127.0.0.1:8080 http://example.com # Proxy request through Burp Suite/ZAP
```
Use verified HTTPS for credentials and tokens; avoid putting secrets in command arguments or shell history. `-k` permits interception and is only appropriate in controlled tests.

## Wget
Non-interactive network downloader:
```shell
wget http://example.com/payload.bin              # Download single file
wget -O output.bin http://example.com/file       # Save with custom filename
wget -c http://example.com/large.iso             # Resume interrupted download
wget -r -np -k http://example.com/docs/          # Recursively clone web directory
```

## Python 3 Scripting
Python can also serve files from the current directory for a quick transfer or test:

```shell
python3 -m http.server --bind 127.0.0.1
```

The default port is `8000`. For example, opening `http://localhost:8000/readme.html` displays a `readme.html` file in that directory, and the terminal logs the HTTP requests. The illustration shows an example page served this way.

![Example readme page served by Python's HTTP server](module-18-015.png)

This simple server is intended for trusted environments, not production use.

Automating HTTP communication natively using `urllib` or `requests`:
```python
import requests

url = "http://192.168.1.50/api/status"
headers = {"User-Agent": "SecurityScanner/1.0"}
response = requests.get(url, headers=headers, timeout=5)

print(f"Status Code: {response.status_code}")
print(response.text[:200])
```

---

# Backup and Restore
---

Regular backups protect against catastrophic data loss, ransomware, and administrative errors.

#### Rsync
`rsync` (Remote Sync) synchronizes files and directories locally or across networks while transferring only differences (delta encoding).

Common flags:
* `-a` (Archive mode: preserves permissions, symlinks, timestamps, owner, and group).
* `-v` (Verbose).
* `-z` (Compress data during transfer).
* `-P` (Show progress).
* `--delete` (Delete destination files absent from the source; test with `--dry-run` first).
* `-n` / `--dry-run` (Simulate transfer without modifying files).

#### Local Backup:
```shell
rsync -avz /home/user/data/ /backup/user_data/
```

#### Remote Backup over SSH:
```shell
rsync -avz -e ssh /var/www/html/ backupuser@192.168.1.200:/backups/web/
```

#### Restoring from Backup:
```shell
rsync -avz backupuser@192.168.1.200:/backups/web/ /var/www/html/
```

## Encrypted Rsync
Ensure all network transmissions utilize SSH key-based authentication with restricted user accounts:
```shell
rsync -avz -e "ssh -i /root/.ssh/backup_key -p 2222" /data/ backupuser@192.168.1.200:/backup/
```

## Auto-Synchronization
Create an automated script and configure execution via cron:

#### Backup Script (`/usr/local/bin/sync_backup.sh`):
```bash
#!/bin/bash
BACKUP_SRC="/home/user/documents/"
BACKUP_DST="/mnt/backup_drive/documents/"
LOG_FILE="/var/log/backup_sync.log"

echo "=== Backup started at $(date) ===" >> "$LOG_FILE"
if ! mountpoint -q /mnt/backup_drive; then
    echo "Backup failed: destination is not mounted" >> "$LOG_FILE"
    exit 1
fi
if rsync -avz "$BACKUP_SRC" "$BACKUP_DST" >> "$LOG_FILE" 2>&1; then
    echo "=== Backup completed at $(date) ===" >> "$LOG_FILE"
else
    status=$?
    echo "Backup failed with status $status at $(date)" >> "$LOG_FILE"
    exit "$status"
fi
```
Make the script executable and restrict its ownership and write permissions. Run it as a user with access to the source, destination, and log. Synchronization is not a versioned backup: retain independent copies or snapshots and test restores.

#### Schedule in Crontab:
```shell
0 3 * * * /usr/local/bin/sync_backup.sh
```

---

# File System Management
---

Managing disks, partitions, and filesystems is central to system operations and forensics.

### File Types in Linux:
| Indicator | Type | Description |
|---|---|---|
| `-` | Regular file | Text documents, binaries, executables. |
| `d` | Directory | Container listing other files and subdirectories. |
| `l` | Symbolic Link | Pointer referencing another path. |
| `b` | Block device | Storage hardware reading/writing in fixed blocks (e.g., `/dev/sda`). |
| `c` | Character device | Stream hardware transferring single characters (e.g., `/dev/tty`, `/dev/urandom`). |
| `s` | Socket | Inter-process network communication endpoint. |
| `p` | Named pipe (FIFO)| Unidirectional inter-process data channel. |

#### Symbolic Links vs. Hard Links:
* **Symbolic Link (Soft Link)**: Pointer to the path of the original file (`ln -s target linkname`). Breaks if the target is deleted.
* **Hard Link**: Direct pointer to the file's underlying **inode** (`ln target linkname`). Retains file contents even if the original filename is removed.

## Disks & Drives
Inspect physical and logical storage devices:
```shell
lsblk                  # Display block devices, partitions, and mount tree
sudo fdisk -l          # List partition tables on all detected drives
```

**Warning:** Partitioning and formatting can destroy data. Verify the target device with `lsblk` and confirm a usable backup before proceeding.

Partition drives using `fdisk`:
```shell
sudo fdisk /dev/sdb
```
* `p`: Print partition table.
* `n`: Create new partition.
* `d`: Delete partition.
* `w`: Write changes to disk and exit.

Format partition with an ext4 filesystem:
```shell
sudo mkfs.ext4 /dev/sdb1
```

## Mounting
Filesystems must be mounted to a directory mount point to become accessible.

#### Mounting Drives:
```shell
sudo mkdir -p /mnt/usb
sudo mount /dev/sdb1 /mnt/usb
```

#### Unmounting Drives:
```shell
sudo umount /mnt/usb
```
If unmounting fails due to an active process occupying the mount point:
```shell
lsof +D /mnt/usb       # Find processes accessing directory
fuser -vm /mnt/usb     # Inspect processes using the filesystem
```
Stop only the relevant processes after reviewing their impact, then retry unmounting.

#### Static Mounts (`/etc/fstab`):
Configures filesystems mounted automatically at boot:
```
# <device / UUID>                         <mount point>  <type>  <options>       <dump>  <pass>
UUID=a1b2c3d4-e5f6-7890-1234-56789abcdef0  /              ext4    errors=remount-ro 0       1
/dev/sdb1                                 /mnt/data      ext4    defaults        0       2
```

## SWAP
Swap space functions as virtual memory when physical RAM is exhausted.

#### Creating a Swap File:
```shell
sudo fallocate -l 2G /swapfile          # Allocate 2GB file
sudo chmod 600 /swapfile                # Restrict permissions to root only
sudo mkswap /swapfile                   # Format file as swap area
sudo swapon /swapfile                   # Activate swap space
swapon --show                           # Verify active swap spaces
```
To preserve across reboots, add to `/etc/fstab`:
```
/swapfile none swap sw 0 0
```

---

# Containerization
---

Containerization packages applications and dependencies into isolated user spaces sharing the host Linux kernel via **cgroups** (resource limits) and **namespaces** (process isolation).

## Docker
Docker focuses on application-level containerization.

#### Installation:
```shell
sudo apt update
sudo apt install -y docker.io
sudo systemctl enable --now docker
sudo usermod -aG docker $USER           # Note: Grants root-equivalent privileges on host!
```

#### Dockerfile Structure:
```dockerfile
FROM ubuntu:22.04
RUN apt update && apt install -y nginx
COPY index.html /var/www/html/index.html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Building and Running Containers:
```shell
docker build -t custom-web:latest .
docker run -d -p 8080:80 --name web-instance custom-web:latest
```

#### Management Commands:
```shell
docker ps               # List running containers
docker ps -a            # List all containers (including stopped)
docker exec -it web-instance /bin/bash # Spawn interactive shell inside container
docker logs web-instance # View container stdout/stderr logs
docker stop web-instance # Stop container
docker rm web-instance  # Delete container
docker images           # List locally cached images
docker rmi custom-web   # Delete image
```

## Linux Containers (LXC)
LXC provides system-level containers that behave like lightweight virtual machines with their own init process.

#### Installation & Setup:
```shell
sudo apt install -y lxc lxc-templates
```

#### Creating and Managing LXC Containers:
```shell
sudo lxc-create -t download -n ubuntu-container -- --dist ubuntu --release jammy --arch amd64
sudo lxc-start -n ubuntu-container
sudo lxc-info -n ubuntu-container
sudo lxc-attach -n ubuntu-container     # Attach terminal to running container
sudo lxc-stop -n ubuntu-container
sudo lxc-destroy -n ubuntu-container
```

#### Securing LXC:
* **Unprivileged Containers**: Map container UID 0 to an unprivileged host UID using `/etc/subuid` and `/etc/subgid`. This reduces breakout impact but does not guarantee host security; containers share the kernel.
* **Resource Limits**: Use cgroups to limit CPU and memory consumption. CPU weights control relative allocation under contention, while memory limits cap usage. Configure the appropriate LXC settings for the installed LXC and cgroup version.

---

# Network Configuration
---

Configuring interfaces, routing, and access controls is essential for network operations and host auditing.

## Configuring Network Interfaces
#### Modern `ip` Utility (replaces legacy `ifconfig`):
```shell
ip addr show                     # Display all interfaces, IP addresses, and MAC addresses
sudo ip link set dev eth0 up     # Bring interface up
sudo ip link set dev eth0 down   # Bring interface down
sudo ip addr add 192.168.1.50/24 dev eth0   # Assign static IP and CIDR subnet
sudo ip addr del 192.168.1.50/24 dev eth0   # Remove assigned IP
```

#### Routing Configuration:
```shell
ip route show                    # Display kernel routing table
sudo ip route add default via 192.168.1.1 dev eth0  # Set default gateway
```

#### DNS Settings (`/etc/resolv.conf`):
```
nameserver 1.1.1.1
nameserver 8.8.8.8
```

#### Persistent Network Settings (Netplan on Ubuntu):
Configured in `/etc/netplan/*.yaml`:
```yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    eth0:
      dhcp4: no
      addresses:
        - 192.168.1.50/24
      routes:
        - to: default
          via: 192.168.1.1
      nameservers:
        addresses: [1.1.1.1, 8.8.8.8]
```
Apply configuration:
```shell
sudo netplan apply
```

## Access Control Models
* **Discretionary Access Control (DAC)**: Resource owners control access permissions (standard Linux owner/group/other permissions).
* **Mandatory Access Control (MAC)**: Centralized security policy enforced by the kernel regardless of user identity (SELinux, AppArmor).
* **Role-Based Access Control (RBAC)**: Access granted based on organizational roles and profiles (common in enterprise platforms like Solaris).

## Network Troubleshooting
```shell
ping -c 4 1.1.1.1                # Check ICMP reachability
traceroute 1.1.1.1               # Trace intermediate network hops
netstat -tulnp                   # List listening TCP/UDP sockets with associated PIDs
ss -tulnp                        # Modern faster alternative to netstat
```

## Host Hardening
* **AppArmor**: Restricts programs with profiles located in `/etc/apparmor.d/`. Modes: *Enforce* (blocks actions and logs) and *Complain* (logs violations without blocking).
* **SELinux (Security-Enhanced Linux)**: Implements fine-grained MAC using security contexts (`user:role:type:level`).

---

# Remote Desktop Protocols in Linux
---

Remote desktop protocols provide graphical access for administration and desktop usage.

## XServer & X11
The X Window System (X11) utilizes a client-server architecture where the **X Server** runs on the local display hardware and the **X Client** runs remotely, sending GUI rendering requests.

#### X11 Forwarding over SSH:
```shell
ssh -X user@192.168.1.100 /usr/bin/firefox
```

The application runs remotely while its window is displayed by the local X server through the SSH connection. The remote SSH server must permit X11 forwarding.

![Remote graphical application forwarded to a local X server over SSH](module-18-018.svg)

*Security Alert*: X11 forwarding exposes the local display to remote applications. `ssh -X` normally requests restricted forwarding, but restrictions depend on X server support; trusted forwarding (`ssh -Y`) grants broader access. Only forward to trusted hosts.

## XDMCP
X Display Manager Control Protocol provides remote graphical login through a display manager, typically over UDP port 177. It is a legacy protocol and does not encrypt the session; avoid exposing it to untrusted networks and prefer an SSH tunnel or VPN with a secure remote desktop solution.

## VNC (Virtual Network Computing)
Platform-independent desktop sharing protocol (port 5900 + display number).

#### TigerVNC Server Setup:
```shell
sudo apt install -y xfce4 xfce4-goodies tigervnc-standalone-server
vncpasswd                        # Configure VNC access password
```

Define startup script (`~/.vnc/xstartup`):
```bash
#!/bin/sh
unset SESSION_MANAGER
unset DBUS_SESSION_BUS_ADDRESS
startxfce4 &
```
Make executable and launch display `:1` (port 5901):
```shell
chmod +x ~/.vnc/xstartup
vncserver :1 -localhost yes -geometry 1920x1080 -depth 24
```

#### Secure VNC via SSH Port Forwarding:
VNC security depends on the server and selected security type. Keep the server bound to loopback and protect traffic by tunneling over SSH:
```shell
ssh -L 5901:127.0.0.1:5901 -N -f user@192.168.1.100
```
Connect locally to `127.0.0.1:5901` using any VNC viewer.

The viewer connects through the tunnel to the remote VNC display, giving access to the remote desktop and its applications.

![VNC viewer accessing a remote desktop through an SSH tunnel](module-18-017.svg)

---

# Linux Security - TCP Wrappers
---

TCP Wrappers provides host-based access control for network daemons compiled against `libwrap.so`.

### Access Rule Precedence:
1. `/etc/hosts.allow` is evaluated first. If a match is found, access is **allowed**.
2. `/etc/hosts.deny` is evaluated second. If a match is found, access is **denied**.
3. If no matching rule exists in either file, access is **allowed**.

#### Syntax:
```
daemon_list : client_list [: options]
```

#### Configuration Example:
`/etc/hosts.allow`:
```
# Allow SSH access only from local management network
sshd : 192.168.1.0/24, 10.0.0.15
# Allow FTP only from trusted workstation
vsftpd : 192.168.1.50
```

`/etc/hosts.deny`:
```
# Deny all other connections to all services
ALL : ALL
```

---

# Firewall Setup
---

Linux implements network packet filtering inside the kernel via the **Netfilter** framework, controlled using `iptables` (or modern `nftables`).

## Iptables Architecture

### Tables:
1. **filter**: Default table for packet filtering (ACCEPT, DROP, REJECT).
2. **nat**: Network Address Translation (port forwarding, SNAT, MASQUERADE).
3. **mangle**: Specialized packet alteration (TOS, TTL).
4. **raw**: Configures exemptions from connection tracking.

### Chains:
* `INPUT`: Packets destined for the local host.
* `OUTPUT`: Packets generated locally and leaving the host.
* `FORWARD`: Packets routed through the host to another destination.
* `PREROUTING` / `POSTROUTING`: Applied before routing decisions or immediately before transmission.

User-defined chains group reusable rules. Matches can select source or destination addresses, protocol, ports, and connection state; rules are evaluated in order.

### Rules and Targets:
* **ACCEPT**: Packet permitted to pass.
* **DROP**: Packet silently dropped without notifying sender.
* **REJECT**: Packet blocked with an ICMP unreachable error response.
* **LOG**: Packet metadata logged in syslog.

### Standard Firewall Configuration:
This IPv4 example assumes an empty ruleset and SSH on port 2222. Before applying it, inspect existing rules and required services, ensure console access, and arrange a timed rollback. Existing earlier rules can override appended rules. Configure IPv6 separately with `ip6tables` or use an appropriate dual-stack `nftables` policy.
```shell
# Allow loopback, established connections, and management access first:
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 2222 -s 192.168.1.0/24 -j ACCEPT
sudo iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT

# Verify access and rules before changing default policies:
sudo iptables -L -v -n --line-numbers
sudo iptables -P INPUT DROP
sudo iptables -P FORWARD DROP
sudo iptables -P OUTPUT ACCEPT
```
Test a new management connection and required services before cancelling the rollback or persisting the rules.

#### Persisting Rules Across Reboots:
```shell
sudo apt install iptables-persistent -y
sudo netfilter-persistent save
```

---

# System Logs
---

System and security logs located in `/var/log/` provide critical forensic telemetry for incident response and monitoring.

### Log Locations:
* `/var/log/auth.log` (Debian/Ubuntu) or `/var/log/secure` (RHEL): Authentication attempts, SSH logins, and sudo executions.
* `/var/log/syslog` / `/var/log/messages`: General operating system and daemon activity.
* `/var/log/kern.log` / `dmesg`: Kernel ring buffer messages and hardware events.
* `/var/log/apache2/` or `/var/log/nginx/`: Web server access and error logs.
* `/var/log/audit/audit.log`: Linux Auditing System (`auditd`) records.

#### Modern Journald Querying:
```shell
journalctl -u ssh.service        # View logs specific to SSH service
journalctl -f                    # Follow logs in real time
journalctl -b                    # Logs from current boot only
journalctl --since "1 hour ago"  # Time-filtered logs
```

#### Analyzing Authentication Activity:
```shell
# Search for failed SSH login attempts:
grep "Failed password" /var/log/auth.log

# Search for successful administrative sudo usage:
grep "COMMAND=" /var/log/auth.log
```

---

# Solaris
---

Solaris is an enterprise Unix operating system developed originally by Sun Microsystems and subsequently maintained by Oracle.

## Linux vs. Solaris Differences
* **Kernel & Architecture**: Linux is a monolithic Unix-like kernel; Solaris is a true POSIX-certified Unix system developed from SVR4.
* **Filesystem**: Solaris pioneered **ZFS**, featuring integrated storage pools, copy-on-write snapshots, and data integrity verification.
* **Service Management**: Solaris uses the **Service Management Facility (SMF)** managed via `svcs`, `svcadm`, and `svccfg` instead of `systemd`.
* **Virtualization**: Solaris features **Solaris Zones** (lightweight OS virtualization) and LDOMs (hardware hypervisors).

## Operational Comparison

#### System Information:
```shell
uname -a                         # Kernel and OS version
psrinfo -v                       # Processor details
prtconf                          # Hardware and physical memory configuration
showrev -p                       # Installed patches
```

#### Package Management:
Solaris uses the Image Packaging System (`IPS`):
```shell
pkg search <package>             # Search package repository
pkg install <package>            # Install package
pkg list                         # List installed packages
```

#### NFS Shares in Solaris:
Configured in `/etc/dfs/dfstab`:
```
share -F nfs -o rw=192.168.1.0/24 /export/share
```
Apply shares:
```shell
shareall
dfshares                         # List shared resources
```

#### Process Inspection (`/proc` Tools):
Solaris includes specialized process diagnostic utilities:
* `ptree <PID>`: Displays visual tree of process parentage.
* `pflags <PID>`: Displays tracing flags and process credentials.
* `pmap <PID>`: Displays process address space and memory mappings.
* `pfiles <PID>`: Inspects a process's open file descriptors.
* `truss`: Traces Solaris system calls and signals; on Linux, `strace` serves a similar purpose and can follow child processes with `-f`.

#### Privileged Execution (`pfexec` and RBAC):
Solaris replaces `sudo` with granular Role-Based Access Control (RBAC):
* User execution profiles defined in `/etc/security/exec_attr`.
* Users assigned profiles execute authorized commands with elevated privileges via `pfexec`:
```shell
pfexec /usr/sbin/zfs snapshot pool/data@snap1
```

---

# Shortcuts
---

Keyboard shortcuts significantly enhance command-line productivity:

| Shortcut | Function |
|---|---|
| **Tab** | Context-aware auto-complete for commands, paths, and options. |
| **Tab 2x** | Lists all available completion options. |
| **Ctrl + A** | Move cursor to the beginning of the line. |
| **Ctrl + E** | Move cursor to the end of the line. |
| **Ctrl + U** | Cut text from cursor to the start of the line. |
| **Ctrl + K** | Cut text from cursor to the end of the line. |
| **Ctrl + W** | Cut previous word. |
| **Ctrl + Y** | Paste previously cut text (yank). |
| **Ctrl + C** | Send `SIGINT` to terminate current foreground task. |
| **Ctrl + Z** | Send `SIGTSTP` to suspend foreground task to background. |
| **Ctrl + D** | Send EOF (End-of-File) / Exit current shell session. |
| **Ctrl + L** | Clear terminal screen (equivalent to `clear`). |
| **Ctrl + R** | Reverse incremental search through command history. |
| **!!** | Re-run last executed command (`sudo !!`). |
| **!$** | Reference the last argument of the previous command. |
| **Ctrl + Shift + Plus** | Zoom in / increase terminal font size. |
| **Ctrl + Minus** | Zoom out / decrease terminal font size. |

---

# Fuentes y Referencias
---

* **Linux Documentation Project (LDP)**: [https://tldp.org/](https://tldp.org/)
* **Filesystem Hierarchy Standard (FHS)**: [https://refspecs.linuxfoundation.org/FHS_3.0/fhs-3.0.html](https://refspecs.linuxfoundation.org/FHS_3.0/fhs-3.0.html)
* **Debian Reference & Documentation**: [https://www.debian.org/doc/manuals/debian-reference/](https://www.debian.org/doc/manuals/debian-reference/)
* **Linux Kernel Documentation**: [https://www.kernel.org/doc/html/latest/](https://www.kernel.org/doc/html/latest/)
* **Linux Foundation Training & Reference**: [https://www.linuxfoundation.org/](https://www.linuxfoundation.org/)
* **Man7 Linux Man Pages**: [https://man7.org/linux/man-pages/](https://man7.org/linux/man-pages/)
* **GNU Operating System Documentation**: [https://www.gnu.org/manual/manual.html](https://www.gnu.org/manual/manual.html)
* **Red Hat Enterprise Linux System Administration Guide**: [https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux)
* **Oracle Solaris System Administration Documentation**: [https://docs.oracle.com/cd/E36784_01/](https://docs.oracle.com/cd/E36784_01/)
* **GTFOBins Unix Binaries Privilege Escalation Reference**: [https://gtfobins.github.io/](https://gtfobins.github.io/)
