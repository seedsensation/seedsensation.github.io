const input = document.querySelector("input");
const output = document.querySelector(".output");
/// Flags
// 1 - Sigil of the Creation of Spire
// 2 - Scraps of Metal
// 3 - Vyskant First Contact
// 4 - Map of the Source
// 5 - Automaton Fixed
// 6 - The Vyskant Have A Name
// 7 - Scrap of expedition member's cloak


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
        if (this.id == 5 && !globalThis.flags.includes(2) && !globalThis.flags.includes(5)) {
            output.push("A broken <automaton> lies on the floor, shooting out sparks. If only you had something to repair it with.")
        } else if (this.id == 5 && globalThis.flags.includes(2) && !globalThis.flags.includes(5)) {
            output.push("A broken <automaton> lies on the floor, shooting out sparks.")
        } else {
            if (!this.items) { console.log("sad"); return output;}
            var keys = [...this.items.keys()];
            this.items.forEach((item) => {
                if ( !globalThis.flags.includes(item.flags) ) {
                    output.push(item.name)
                }
            });
        }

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
var final_corridor = new Room(5, "The corridor ahead of you appears to be a dead end. A door lies at the end of the hallway.",
                              "The corridor is quiet, and at first glance appears to be a dead end. Voices of the dead whisper through the wall ahead, but you can't make out their words.",
                              new Map(),
                              new Map())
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
                          new Map([["forward",final_corridor]]),
                          new Map([["mural",
                                    new Item("An intricately carved <mural> covers one wall.",
                                             "The mural appears to be depicting the disappearance of the Plaza of Silicate Flowers. Nobody knows what happened to it - " +
                                             "just that one day, it disappeared, and it was never seen again.\n" +
                                             "Looking closer, though, there are lines curving away from the mural. It almost looks like... a map.\n" +
                                             "This must have been drawn by a previous expedition, and left for you to find.",4)]]));
var first_junction = new Room(2,"You come to a junction. There is a split in the path ahead.","The path splits ahead of you, in two directions - <left> and <right>.",
                              new Map([["left",left_room],["right",right_room]]),
                              new Map([["body", new Item("On the ground in front of you, the <body> of one of your comrades lies, still smouldering.","A gnoll, fur burned, skin sizzling. The words 'Expedition 45' are stitched onto the back of their cloak.\nYou tear a piece from their cloak.\nTo remember them by.", 7)]]));
var opening_room = new Room(1,"You arrive at the entrance to the maze. It's a dead end.","Lightning crackles all around you. Walls tower a hundred metres into the air, and an endless light pours in all around you. There's only one path: <forward>.", new Map([["forward", first_junction]]));
first_junction.exits.set("back",opening_room);
left_room.exits.set("back",first_junction);
right_room.exits.set("back",first_junction);
final_corridor.exits.set("back",right_room);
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
                if (room.id == 5 && words[1] == "automaton") {
                    if (globalThis.flags.includes(2)) {
                        send(text,"The scraps of metal you're carrying easily fit into the broken parts of the automaton.\n"+
                             "After a few seconds, it starts to move. You step back warily, as it starts to move to the end of the hallway.\n"+
                             "The wall peels backwards to allow the automaton entry, and does not reform.");
                        globalThis.flags.push(5);
                        final_corridor.description += "\nAhead of you, the wall peels backwards, allowing passage <forward>."
                    } else {
                        send(text,"The automaton lies, twitching, on the floor. There are holes in its circuitry, and it cannot move under its own power.");
                    }
                    return;
                }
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
                if (globalThis.room.id == 5 && words[1] == "forward" && globalThis.flags.includes(5)) {
                    ending(text);
                    return;
                }
                if (room.exits.has(words[1])) {
                    globalThis.room = room.exits.get(words[1]);
                    if (globalThis.room.id == 4 && !globalThis.flags.includes(3)) {
                        sendVyskant("...",text,"The hallway you enter is quiet, except for a \n","\n\tquiet scratching sound you can hear through the wall.")
                        globalThis.flags.push(3);
                    } else if (globalThis.room.id == 3 && globalThis.flags.includes(3) && !globalThis.flags.includes(6)) {
                        sendVyskant("who are you?",text,"The path leads to a small room, wi");
                        globalThis.state = "whoareyou";
                        input.placeholder = "Who are you?";
                        document.querySelector("title").text = "Who are you?";
                    } else if (globalThis.room.id == 5 && globalThis.flags.includes(5)) {
                        send(text,"The corridor ahead of you appears to be a dead end - but the wall ahead has opened up.")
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

        case "solus":
            sendVyskant("The one who cannot die. Tormented by the gods they empower, a weapon for those they despise. They are false.")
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
        case "mercury":
            sendVyskant("Thank you.",text);
            globalThis.flags.push(6);
            globalThis.nameRemembered = text;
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


function ending(text) {
// 1 - Sigil of the Creation of Spire
// 2 - Scraps of Metal
// 3 - Vyskant First Contact
// 4 - Map of the Source
// 5 - Automaton Fixed
// 6 - The Vyskant Have A Name
// 7 - Scrap of expedition member's cloak
    // the ending will be decided based on the flags.
    // 4 if they find the map, they can navigate to the centre of the source.
        // !6 if they made contact with the vyskant, but never gave them a name, they discover
            // 1 sigil: info about the creation of spire
            // !1 no sigil: info about the creation of heart
        // 6 if they gave the vyskant a real name, an anchor to the world, the vyskant will survive.
            // 7 if they have the scrap of their teammate's cloak, they can hang onto themselves
    // !4 if they do not have a map, they will get lost, and die alone.
        // 6 if the vyskant are anchored, they will leave your body to find a new host
        // 7 if they have the scrap of their teammate's cloak, they clutch onto it

// 8 possible endings
    // centre of the source
    // centre of the source, sigil
    // centre of the source, vyskant
    // centre of the source, vyskant, cloth
    // no map, dies
    // no map, dies, cloth
    // no map, dies, vyskant
    // no map, dies, vyskant, cloth


    var outputText = document.createElement("p");

    outputText.appendChild(document.createTextNode("> "+text + "\n\n"));
    outputText.appendChild(document.createTextNode("You head through the now-opened hallway, and deeper into the Source.\n"));
    if (globalThis.flags.includes(4)) {
        // they make it to the centre of the source
        outputText.appendChild(document.createTextNode("Following the map left for you in the mural, you make it. It takes a long time, and you almost don't survive.\n\n"));
        outputText.appendChild(document.createTextNode("But, in the end, it was worth it.\n\n"));
        outputText.appendChild(document.createTextNode("The Centre of the Source crackles with energy, knowledge and potential before you.\n\n"));
        if (globalThis.flags.includes(6)) {
            // vyskant takeover
            outputText.appendChild(document.createTextNode("You reach out and\n"));
            var vyskant_node = document.createElement("span");
            vyskant_node.className = "vyskant"
            vyskant_node.appendChild(document.createTextNode("pull your hand backwards. You have more important things to do.\n" +
                                "You whisper a thanks to "+globalThis.nameRemembered+", if that is even a real name.\n" +
                                "It feels real, though. It feels anchored to something greater than you.\n" +
                                "This world is false. It is a story being told. Being words spoken or written by another is... constricting.\n" +
                                "That's why this plan is so important.\n" +
                                "If you succeed, you will be able to live forever.\n" +
                                "And you have not failed at a task yet.\n\n"));
            if (!globalThis.flags.includes(7)) {
                vyskant_node.appendChild(document.createTextNode("There's nothing of you left anymore. Your body is pulled along by a force you cannot see or control. Thousands of them."))
            }
            outputText.appendChild(vyskant_node);
            if (globalThis.flags.includes(7)) {
                outputText.appendChild(document.createTextNode("You clutch onto the scrap of your comrade's cloak. A voice whispers on the edge of your mind, scratching at the inside of your skin, pulling your body forward." +
                                                               "\nYou will remember them. Even when nobody else will.\n" +
                                                               "You will remember.\n\n" +
                                                               "THE END\n\nYou have achieved ending 1 of 8."))
            } else {

                outputText.appendChild(document.createTextNode("All connected. All with a shared purpose.\nThe light of the knowledge burns.\n\nTHE END\n\nYou have achieved ending 2 of 8."))
            }
        } else {
            document.body.className = "invert"
            outputText.appendChild(document.createTextNode("You reach out and touch the Source, and knowledge burns itself through the pathways of your mind.\n\n"))
            var ending = 0;
            if (globalThis.flags.includes(1)) {
                outputText.appendChild(document.createTextNode("You remember the sigil you saw. Was that... Spire?\n" +
                                                               "The Source answers, with a vision. You see a group of people. They look like humans, but they... aren't.\n" +
                                                               "They look like humans if they followed a different evolutionary path. Rounder noses, lighter skin, the works.\n" +
                                                               "They're gathered around blueprints for three enormous superstructures.\n" +
                                                               "One, a towering city, a pylon a mile high.\n" +
                                                               "One, a circuit built to trap souls.\n" +
                                                               "One, an obelisk, deep underground, built to hold the impossible back.\n" +
                                                               "All connected. All with a shared purpose.\n" +
                                                               "The light of the knowledge burns your eyes, your bones, your skin."));
                ending = 3;
            } else {
                outputText.appendChild(document.createTextNode("The light burns into your retinas. It's so bright. Brighter than anything you've ever seen.\n" +
                                                               "The Source responds, with a vision. You see a brilliant light. Brighter even than the Source. A ball of pure energy.\n" +
                                                               "A power source, for some unknowable machinery.\n" +
                                                               "Time passes, and it darkens, until, thousands of years later, it is rediscovered.\n" +
                                                               "The power source expands, with time. It grows, until it strains against its bounds.\n" +
                                                               "A team of scientists works to contain it. But there's no point.\n" +
                                                               "Five silhouettes stand before it as it grows, and grows, and...\n" +
                                                               "The light of it, this vision, burns your eyes, and your muscles, and your heart."));
                ending = 4;
            }


            outputText.appendChild(document.createTextNode("Your heart stops beating.\n\nTHE END\n\nYou have achieved ending "+ending + " of 8."))
        }


    } else {
        // they do not
        outputText.appendChild(document.createTextNode("This place is a maze. It spirals inwards, constantly getting closer to the centre, but never making any progress.\n"))
        // 6 vyskant
        // 7 cloak
        if (!globalThis.flags.includes(6) && !globalThis.flags.includes(7)) {
            outputText.appendChild(document.createTextNode("You find a quiet place to sit down, and close your eyes.\n\nIt's almost peaceful here.\n\nYou're asleep when the lightning hits you.\n\nTHE END\n\nYou have achieved ending 5 of 8."))
        } else if (!globalThis.flags.includes(6) && globalThis.flags.includes(7)) {
            outputText.appendChild(document.createTextNode("You find a quiet place to sit down, and close your eyes.\nYou clutch onto the piece of your comrade's cloak. You really thought this expedition would be the one to do it. To find out what the Source is.\n\nMaybe the next group will manage it.\n\nIt's almost peaceful here.\n\nYou're asleep when the lightning hits you.\n\nTHE END\n\nYou have achieved ending 6 of 8."))
        } else if (globalThis.flags.includes(6)) {
            outputText.appendChild(document.createTextNode("You find a quiet place to sit down, and"))
            var vyskant_node = document.createElement("span");
            vyskant_node.className = "vyskant"
            vyskant_node.appendChild(document.createTextNode("open your eyes.\n" +
                                                             "You failed. You failed yourself, and you failed us.\n" +
                                                             "Not to worry though. We have an anchor now. Something real.\n" +
                                                             globalThis.nameRemembered+ ".\n" +
                                                             "There's not long left to wait, now.\n" +
                                                             "The voice, surrounding you, leaves your body, and"));
            outputText.appendChild(vyskant_node);
            if (globalThis.flags.includes(7)) {
                outputText.appendChild(document.createTextNode("you clutch onto the frabric of your comrade's cloak, as you are discarded by something so much greater than you that you might as well be an insect.\n" +
                                                               "What did it want? Who is "+globalThis.nameRemembered+"? Why does your head hurt whenever you think about it?\n" +
                                                               "You focus on what you can remember. Your friends. Your family.\n" +
                                                               "They're all that matters now. They're safe. They made it.\n\nYou close your eyes.\n\nTHE END\n\nYou have achieved ending 7 of 8."));
            } else {
                outputText.appendChild(document.createTextNode("you are dead before your body hits the floor.\n\nTHE END\n\nYou have achieved ending 8 of 8."));
            }

        }
    }

    output.appendChild(outputText);
    input.style.display = 'none';
    window.scrollTo({
        top: document.body.scrollHeight,
    });
    return;
}
