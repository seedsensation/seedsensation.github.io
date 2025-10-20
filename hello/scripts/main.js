const input = document.querySelector("input");
const output = document.querySelector(".output");

// Scroll to the bottom of the page
window.scrollTo({
    top: document.body.scrollHeight,
});


class Room {
    name = "";
    description = "";
    id = 0;
    exits = {};
    items = {};
    constructor(id, name, description, exits, items) {
        this.id = id;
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

function sendVyskant(v, command = "", p1 = "", p2 = "") {
    if (command != "") {
        const command_node = document.createElement("p");
        command_node.appendChild(document.createTextNode("> "+command))
        output.appendChild(command_node);
    }

    const full_node = document.createElement("p");

    if (p1 != "") {
        const textnodep1 = document.createTextNode(p1);
        full_node.appendChild(textnodep1);

    }

    const vyskant = document.createElement("span");
    vyskant.className = "vyskant";
    const textnodep2 = document.createTextNode(v);
    vyskant.appendChild(textnodep2);
    full_node.appendChild(vyskant);

    if (p2 != "") {
        const textnodep3 = document.createTextNode(p2+"\n\n");
        full_node.appendChild(textnodep3);
    }

    output.appendChild(full_node);
    window.scrollTo({
        top: document.body.scrollHeight,
    });
}
var inventory = [];
var flags = [];
globalThis.falsenamecounter = 0;
globalThis.state = "explore";
var left_room = new Room(3,"The path leads to a small room, with sigils carved into the walls.",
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
var right_room = new Room(4,"The hallway you enter is quiet, except for a quiet scratching sound you can hear through the wall.","The hallway continues <forward>, and intricate carvings cover the wall.",
                          new Map(),
                          new Map([["mural",
                                    new Item("An intricately carved <mural> covers one wall.",
                                             "The mural appears to be depicting the disappearance of the Plaza of Silicate Flowers. Nobody knows what happened to it - " +
                                             "just that one day, it disappeared, and it was never seen again.\n" +
                                             "Looking closer, though, there are lines curving away from the mural. It almost looks like... a map.\n" +
                                             "This must have been drawn by a previous expedition, and left for you to find.",4)]]));
var first_junction = new Room(2,"You come to a junction. There is a split in the path ahead.","The path splits ahead of you, in two directions - <left> and <right>.",
                              new Map([["left",left_room],["right",right_room]]),
                              new Map([["body", new Item("On the ground in front of you, the <body> of one of your comrades lies, still smouldering.","A gnoll, fur burned, skin sizzling. The words 'Expedition 45' are stitched onto the back of their cloak.\nYou tear a piece from their cloak.\nTo remember them by.", 3)]]));
var opening_room = new Room(1,"You arrive at the entrance to the maze. It's a dead end.","Lightning crackles all around you. Walls tower a hundred metres into the air, and an endless light pours in all around you. There's only one path: <forward>.", new Map([["forward", first_junction]]));
first_junction.exits.set("back",opening_room);
left_room.exits.set("back",first_junction);
right_room.exits.set("back",first_junction);
globalThis.room = opening_room;
globalThis.flags = [];

function respond(text) {
    room = globalThis.room;
    flags = globalThis.flags;
    if (globalThis.state == "explore") {
        words = text.toLowerCase().split(" ");
        if (words.length > 2) {
            send(text,"Please limit your commands to two words.")
            return;
        }
        if (( words[0] == "hello" || words[0] == "hi" ) && globalThis.flags.includes(3)) {
            send(text,"There is no response.");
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
                    if (globalThis.room.id == 4 && !globalThis.flags.includes(3)) {
                        sendVyskant("...",text,"The hallway you enter is quiet, except for a \n","\n\tquiet scratching sound you can hear through the wall.")
                        globalThis.flags.push(3);
                    } else if (globalThis.room.id == 3 && globalThis.flags.includes(3)) {
                        sendVyskant("who are you?",text,"The path leads to a small room, wi");
                        globalThis.state = "whoareyou";
                        input.placeholder = "Who are you?";
                        document.querySelector("title").text = "Who are you?";


                    }
                    else {
                        send(text, globalThis.room.name);
                    }
                } else {
                    send(text, "There's nothing in that direction.");
                }
            }
            break;
        default:
            send(text,"Unknown command.\nUse 'help' to see available commands.");
        }
    } else if (globalThis.state == "whoareyou") {
        var response = text.toLowerCase();
        switch (response) {

        // Heart PCs
        case "mera":
        case "merasaige":
            sendVyskant("The one that should be dead. The curse burns through their blood. Their name is false.",text)
            globalThis.falsenamecounter++;
            break;
        case "zakkish":
            sendVyskant("The one running from what they know to be inevitable. They can't escape it. Still, they are false.",text)
            globalThis.falsenamecounter++;
            break;
        case "vincent":
            sendVyskant("The one that sought immortality, that now seeks forgiveness. They know it is not possible, but they strive anyway. Their name is false.", text)
            globalThis.falsenamecounter++;
            break;
        case "majyd":
            sendVyskant("The one with our song sang in their blood. They are close to us, and still, they are false.",text)
            globalThis.falsenamecounter++;
            break;
        case "fog":
        case "charcoal-smoking-in-fog":
            sendVyskant("The one that loses themselves, that forgets those who love them most. They are false.",text)
            globalThis.falsenamecounter++;
            break;

        // Spire PCs
        case "claire":
            sendVyskant("The one who was blinded. The Goddess whispers to them, and yet, they are false.",text)
            globalThis.falsenamecounter++;
            break;
        case "stephané":
            sendVyskant("The name, buried under countless lies. Do they remember who they are? Do they know that they, too, are false?",text)
            globalThis.falsenamecounter++;
            break;

        case "steph":
        case "sparks-like-lightning":
        case "steph sparks-like-lightning":
            sendVyskant("This name is falser than most.",text);
            globalThis.falsenamecounter++;
            break;

        case "narcissus":
            sendVyskant("The one concerned only with themselves. They believe they deserve everything they have received. How would they react if they knew they were false?",text)
            globalThis.falsenamecounter++;
            break;

        case "vivienne":
            sendVyskant("The one who seeks knowledge, working in the shadows, reading futures that may never come to pass. Perhaps they know that they are false.",text)
            globalThis.falsenamecounter++;
            break;

        // NPCs
        case "autumn":
            sendVyskant("The one that was forgotten. They will never come home to her, for she does not exist.",text)
            globalThis.falsenamecounter++;
            break;
        case "frumious":
            sendVyskant("Do not speak of him.",text)
            globalThis.falsenamecounter++;
            break;
        case "sienna":
            sendVyskant("The commander has fallen. Who is worthy to take her place?",text)
            globalThis.falsenamecounter++;
            break;
        case "hive":
        case "bees":
        case "deep apiarist":
        case "deep apiarists":
            sendVyskant("They are more aware than most.",text)
            globalThis.falsenamecounter++;
            break;
        case "theo":
            sendVyskant("He died for a cause soon abandoned. What was it for?",text)
            globalThis.falsenamecounter++;
            break;
        case "cass":
            sendVyskant("She seeks revenge. She will never find it.",text)
            globalThis.falsenamecounter++;
            break;
        case "vexilia":
            sendVyskant("The one who seeks oblivion. Would it bring her comfort, I wonder, to know that nothing that has happened to her is real?",text)
            globalThis.falsenamecounter++;
            break;
        case "vex":
        case "vexalia":
            sendVyskant("She would have you put to death for such a grave mistake.",text)
            globalThis.falsenamecounter++;
            break;


        // Players
        case "holly":
        case "jack":
        case "annabelle":
        case "tobi":
        case "tom":
        case "pidge":
            sendVyskant("Thank you.",text);
            globalThis.state = "explore";
            input.placeholder = "Enter Command...";
            document.querySelector("title").text = "Contact.";
            send(globalThis.room.name);
            return;

        case "stephcilia":
            sendVyskant("One name.",text);
            return;

        default:
            sendVyskant("No.",text);
            return;
        }

        if (globalThis.falsenamecounter == 3) {
            sendVyskant("These names are nothing. Words on paper. Sound through a speaker. Memories stored in decaying flesh. None are real.")
        }
    }
}
