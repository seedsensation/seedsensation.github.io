const input = document.querySelector("input");
const output = document.querySelector(".output");

// Scroll to the bottom of the page
window.scrollTo({
    top: document.body.scrollHeight,
});


class Room {
    name = "";
    description = "";
    exits = {};
    items = {};
    constructor(name, description, exits, items) {
        this.name = name;
        this.description = description;
        this.exits = exits;
        this.items = items;
    }

    roomDescription() {
        var output = [];
        output.push(this.description);
        if (!this.items) { console.log("sad"); return output;}
        var keys = [...this.items.keys()];
        this.items.forEach((item) => {
            if ( !globalThis.flags.includes(item.flags) ) {
                output.push(item.name)
            }
        });

        return output;
    }
}
class Item {
    name = "";
    description = "";
    flags = 0;
    required_flag = 0;
    failed_description = 0;

    constructor(name, description, flags, required_flag, failed_description) {
        this.name = name;
        this.description = description;
        this.flags = flags;
        this.required_flag = required_flag;
        this.failed_description = failed_description;
    }
}



input.addEventListener("keypress", (e) => {
    if ( e.charCode === 13 ) {
        respond(input.value);
        input.value = "";
    }
});

function send() {
    if (arguments.length > 1) {
        arguments[0] = "> "+ arguments[0]
    }

    const full_node = document.createElement("p");
    for (const text of arguments) {
        if (Array.isArray(text)) {
            for (var i=0; i < text.length; i++) {
                const node = document.createElement("p");
                const textnode = document.createTextNode(text[i]);
                node.appendChild(textnode);
                full_node.appendChild(node);
            }
        } else {
            const node = document.createElement("p");
            const textnode = document.createTextNode(text);
            node.appendChild(textnode);
            full_node.appendChild(node);
        }
    }

    output.appendChild(full_node);
    // Scroll to the bottom of the page
    window.scrollTo({
        top: document.body.scrollHeight,
    });
}
var inventory = [];
var flags = [];
var left_room = new Room("The path leads to a small room, with sigils carved into the walls.",
                         "The room is small, square and grey. The walls have circuitry running through them, with sparks of light occasionally running through them. The only exit is <back>wards.",
                         new Map(),
                         new Map([["sigil",
                                   new Item("A glowing <sigil> depicting a tower in a desert is embossed in the wall, glowing with light.",
                                            "A small sigil, crackling with a golden light.\n" +
                                            "You reach out to touch it.\n" +
                                            "The lightning reaches out, and touches your hand, and you see an image before you.\n" +
                                            "A towering structure, impossibly tall, stretches into the clouds. It's still under construction.\n" +
                                            "Cables, at least ten feet in diameter, run through the bulk of the structure.\n\n" +
                                            "They look like veins.\n\n" +
                                            "You snap back into reality with a start.",1)],
                                  ["scraps",
                                   new Item("Some <scraps> of metal litter the floor.",
                                            "Scraps of metal litter the floor. Parts of a machine long disassembled.\n" +
                                            "You pocket them.",2)]]));
var right_room = new Room("Right","h",new Map(), new Map());
var first_junction = new Room("You come to a junction. There is a split in the path ahead.","The path splits ahead of you, in two directions - <left> and <right>.",
                              new Map([["left",left_room],["right",right_room]]),
                              new Map([["body", new Item("On the ground in front of you, the <body> of one of your comrades lies, still smouldering.","A gnoll, fur burned, skin sizzling. The words 'Expedition 45' are stitched onto the back of their cloak.\nYou tear a piece from their cloak.\nTo remember them by.", 3)]]));
var opening_room = new Room("You arrive at the entrance to the maze. It's a dead end.","Lightning crackles all around you. Walls tower a hundred metres into the air, and an endless light pours in all around you. There's only one path: <forward>.", new Map([["forward", first_junction]]));
first_junction.exits.set("back",opening_room);
left_room.exits.set("back",first_junction);
right_room.exits.set("back",first_junction);
globalThis.room = opening_room;
globalThis.flags = [];

function respond(text) {
    room = globalThis.room;
    flags = globalThis.flags;
    words = text.toLowerCase().split(" ");
    if (words.length > 2) {
        send(text,"Please limit your commands to two words.")
        return;
    }
    switch ( words[0] ) {
    case "help":
        send(text,"Use these commands to interact with the world:\nLook <direction, optional> - describe the area, or a specific item/direction\nGet <item> - pick up an item\nGo <exit> - head in a direction");
        break;
    case "look":
    case "get":
        if (words.length == 1) {
            send(text, room.roomDescription());
        } else if (words[1]) {
            if ( room.items.has ) { console.log("WOO") }
            if (room.items.has(words[1])) {
                var item = room.items.get(words[1]);
                if (globalThis.flags.includes(item.flags)) {
                    send(text,"You've already investigated that.");
                } else {
                    globalThis.flags.push(item.flags);
                    send(text, item.description);
                }
            } else {
                send(text, "There's no item in the room matching that description.")
            }
        }
        break;
    case "go":
        if (words[1]) {
            if ( room.exits.has ) { console.log("YEAH"); }
            if (room.exits.has(words[1])) {
                globalThis.room = room.exits.get(words[1]);
                send(text, globalThis.room.name);
            } else {
                send(text, "There's nothing in that direction.");
            }
        }
        break;
    default:
        send(text,"Unknown command.\nUse 'help' to see available commands.");
    }
}

