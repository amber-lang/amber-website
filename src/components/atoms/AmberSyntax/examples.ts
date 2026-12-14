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
    `fun double(n: Int): Int {
    return n * 2
}

let values = [8, 21]
for n in values {
    echo(double(n))
}`,
    `let files = ["main", "test"]
fun path(name: Text): Text {
    return "src/{name}.ab"
}

for file in files {
    echo(path(file))
}`,
];

// The crystal samples individual characters from this continuous stream.
export const source = programs.join(" ").replace(/\s+/g, " ") + " ";
