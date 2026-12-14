export const example = `fun greet(name: Text): Text {
    return "Hello, {name}!"
}

let names = ["amber", "bash"]
for name in names {
    echo(greet(name))
}`;

export const programs = [
    example,
    `let names = ["amber", ""]
for name in names {
    $ test -n "{name}" $ failed {
        echo("Missing name")
        continue
    }
    echo("Hi, {name}!")
}`,
    `import { file_exists, file_read } from "std/fs"
import { split, trim } from "std/text"

fun load_hosts(path: Text): [Text]? {
    if not file_exists(path) {
        fail 1
    }
    const content = file_read(path)?
    let hosts = [Text]
    for line in split(content, "\\n") {
        const host = trim(line)
        if len(host) > 0 {
            hosts += [host]
        }
    }
    return hosts
}`,
    `fun ping_all(hosts: [Text]): Int {
    let reachable = 0
    for index, host in hosts {
        silent $ ping -c 1 -W 2 {host} $ failed {
            echo("[{index}] {host} is down")
            continue
        }
        reachable += 1
        echo("[{index}] {host} is up")
    }
    return reachable
}`,
    `main(args) {
    const path = len(args) > 1 then args[1] else "hosts.txt"
    const hosts = load_hosts(path) failed {
        echo("Cannot read {path}")
        exit(1)
    }
    const up = ping_all(hosts)
    echo("{up} of {len(hosts)} hosts responded")
}`,
    `fun double(n: Int): Int {
    return n * 2
}

let values = [8, 21]
for n in values {
    echo(double(n))
}`,
    `import { env_var_get } from "std/env"
import { date_now, date_format_posix } from "std/date"

const stamp = trust date_format_posix(date_now(), "%Y-%m-%d")
const home = trust env_var_get("HOME")
const target = "{home}/backups/{stamp}"

$ mkdir -p "{target}" $ failed {
    echo("Could not create {target}")
    exit(1)
}`,
    `let sources = ["Documents", "Projects", "Pictures"]
let copied = 0
for folder in sources {
    $ rsync -a --delete "{home}/{folder}" "{target}" $ failed {
        echo("Skipped {folder}")
        continue
    }
    copied += 1
}
echo("Backed up {copied} folders to {target}")`,
    `let files = ["main", "test"]
fun path(name: Text): Text {
    return "src/{name}.ab"
}

for file in files {
    echo(path(file))
}`,
    `import { split, trim, join, uppercase } from "std/text"
import { array_contains } from "std/array"

pub fun slugify(title: Text): Text {
    const words = split(trim(title), " ")
    return join(words, "-")
}

fun release(version: Text, branch: Text): Null? {
    const allowed = ["main", "stable"]
    if not array_contains(allowed, branch) {
        echo("Releases only ship from main or stable")
        fail 1
    }
    $ git tag -a "v{version}" -m "Release {version}" $?
    $ git push origin "v{version}" $?
    echo("Tagged {uppercase(branch)} as v{version}")
}`,
    `import { split, trim, parse_int } from "std/text"

fun count_lines(file: Text): Int {
    const output = trust $ wc -l < "{file}" $
    const count = parse_int(trim(output)) failed {
        echo("Cannot count {file}")
        return 0
    }
    return count
}

let total = 0
let sources = trust $ find src -name "*.ab" $
for file in split(sources, "\\n") {
    const count = count_lines(file)
    total += count
    echo("{count} lines in {file}")
}
echo("Total: {total} lines")`,
    `let attempts = 0
loop {
    attempts += 1
    silent $ curl -fsS https://amber-lang.com $ succeeded {
        echo("Online after {attempts} tries")
        break
    }
    if attempts >= 5 {
        echo("Still offline, giving up")
        break
    }
    trust $ sleep 2 $
}`,
    `import { split, trim, parse_int } from "std/text"

fun human_size(bytes: Int): Text {
    if bytes < 1024 {
        return "{bytes} B"
    }
    if bytes < 1048576 {
        return "{bytes / 1024} KB"
    }
    return "{bytes / 1048576} MB"
}

let logs = trust $ ls /var/log $
for log in split(logs, "\\n") {
    const size = trust $ stat -c %s "/var/log/{log}" $
    echo("{log}: {human_size(parse_int(size) failed { 0 })}")
}`,
];

// The crystal samples individual characters from this continuous stream.
export const source = programs.join(" ").replace(/\s+/g, " ") + " ";
