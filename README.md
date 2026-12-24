# SugarLite
A lightweight, passage-based framework for HTML based games. Inspired by Twine & SugarCube.

# Index
- [Features](#features)
- [Project Structure](#project-structure)
- [Quick Start Guide](#quick-start-guide)
- [Documentation](#documentation)

# Features
- Passage based content
- Replaceable interface
- Save & Load system
- Queued notifications
- Modal dialog
- Paperdoll support
- Basic inventory & quest system

# Project Structure
```
Project folder
├─ data/ ------------- Game specific content
│  ├─ passages/ ------ Passages and passage scripts
│  │  ├─ Start.html -- Example passage
│  │  ├─ Start.js ---- Example passage script
│  │  ├─ save.html --- Default save interface
│  │  └─ save.js ----- Default save script
│  ├─ stylesheets/ --- Stylesheets
│  ├─ interface.html - Game interface
│  ├─ interface.js --- Interface scripts
│  ├─ init.js -------- Script that runs on startup
│  ├─ meta.json ------ Game configuration
│  └─ style.css ------ Main Stylesheet
├─ scripts/  --------- SugarLite internal modules
├─ game.js ----------- SugarLite main game runtime
├─ server.js --------- Node.js local server
├─ index.html -------- Main HTML
└─ package.json ------ Node.js configuration
```

# Quick Start Guide
1. Install [Node.js](https://nodejs.org/en)
2. [Download ZIP](https://github.com/AlyxMS/SugarLite/archive/refs/heads/main.zip) or clone this repo: `git clone https://github.com/AlyxMS/SugarLite.git`
3. (Optional) Open the project folder in a code editor.
4. Edit `/data/meta.json` and configure the game title `title`, game unique id `uid`(used for saving and loading), and the name of the starting passage`start`.
5. Create html files in the `/data/passages` folder. The content of this file will be in the `id="main"` element of the interface when rendered. The filename will be its passage name. Sub-folders are supported, do note that duplicate filenames should be avoided.
6. (Optional) Create .js files with the same file name as the passage html file. The .js file should be a single `export default function` which will be executed after the passage is displayed, like the included Start.js.
7. To link to another passage, use the `U.playPassage(passageName)` function.
8. SugarLite requires the Node.js module, express. Run `npm install` from the project directory to install.
9. Run `npm start` to launch the server. The game should automatically open in your browser, if not, visit `localhost:9200`. If port 9200 is in use, change the port number in `server.js` and restart the server. During development, you may reload the webpage without restarting the server to see changes. Do note that SugarLite automatically saves and loads from sessionStorage. To force a "hard restart", use the Restart button in the default interface or run `sessionStorage.clear()` in your browser's console.

# Documentation
- [CORE Structure](#core-structure)
- [Utility API](#utility-api)
  - [Save](#save)
  - [Dialog](#dialog)
  - [Notification](#note)
  - [Layered(Paperdoll)](#layered)
  - [Inventory](#inv)
  - [Quest](#quest)
- [Guides]
  - [Template literals]
  - [Game startup and passage rendering order]
  - [Using stylesheets]
  - [Using custom interface]

## CORE Structure
The `CORE` object consists of the following properties

### CORE.classes - *`Object`*
Contains information used by SugarLite to preserve non-generic object classes.

Example: `CORE.classes.Map`
```js
{
    name: "Map",
    test: value => value instanceof Map,
    serialize: value => [...value],
    revive: data => new Map(data)
}
```
### CORE.State - *`Object`*
Contains data representing the current state of the game. When a save is created, everything within is serialized. When a save is loaded, the State is replaced by the save's State.

### CORE.State.passage - *`String`*
Name of the current played passage.

### CORE.State.variables - *`Object`*
Empty object used to store the game's variables.
**Note the shorthand `V` returns the same object.**

Example:
```js
V.obj = {};
console.log(V.obj === CORE.State.variables.obj); // true
```

### CORE.State.metadata - *`Object`*
Contains the metadata of the current savefile.

Example:
```js
{
    savename: "New Save",
    version: "1.0"
}
```

### CORE.metadata - *`Object`*
Not to be confused with [`CORE.State.metadata`](#corestatemetadata---object). Contains the parsed results of `/data/meta.json`.

### (Internal) CORE.State.serial - *`Number`*
Used by the inventory system to generate UIDs for items that are created during gameplay.

### (Internal) CORE.State.itemDefs - *`Map`*
Used by the inventory system to store item definitions for items that are created during gameplay.

### (Internal) CORE.State.quests - *`Map`*
Used by the quest system to track states of individual quests.

### (Internal) CORE.saves - *`Array`*
Used by the default save interface `/data/save.html` & `/data/save.js` to store metadata of currently existing saves.

### CORE.static - *`Object`*
Empty object used to store the game's static data.
**Note the shorthand `S` returns the same object.**

Example:
```js
//init.js
S.enemies = {
    bandit: {
        name: "Bandit",
        level: 5
    }
};
```
```html
<!-- Start.html -->
<p> A level ${S.enemies.bandit.level} ${S.enemies.bandit.name} has appeared! </p>
```

## Utility API
Accessible from the shorthand `U`. Contains the functions `getPassage`, `playPassage`, `select`, `on`, `print`, `html`, `include`, and the modules `Save`, `Dialog`, `Note`, `Layered`, `Inv`, `Quest`.

### `U.getPassage(passageTitle)`

**Returns** *`Object`*

**Parameters**
- `passageTitle`: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

Returns a passage object, which has the following properties:
- `title`: *`String`* The name of the passage
- `script`: *`Function`* | `null` The default export function from the .js file that shares the name with the passage. If the script does not exist, it is `null`.
- `content`: *`String`* The content of the html file as string.
- `template`: *`Function`* A function that returns the content of the passage, after parsing it as a template literal.

If the passage does not exist, a placeholder object with the searched title is returned. It has null script and the content & template warns the passage is not found.

### `U.playPassage(passageTitle)`

**Returns** *void*

**Parameters**
- `passageTitle`: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

The main method for navigating from one passage to another.

Renders the specified passage onto the `id="main` element. Runs its associated script, if available. Saves State into sessionStorage.

**Example**
```js
    U.on("button#go-to-start", () => U.playPassage(CORE.metadata.start));
```

### `U.select(selection)`

**Returns** *`Array<Node>`* | *`NodeList`* | *`HTMLCollection`*

**Parameters**
- `selection`: *`String`* | *`Node`* | *`Array<Node>`* | *`NodeList`* | *`HTMLCollection`*

**Description**
This function standardizes the input into a return value that can be spread and appended.

If `selection` is a string, it is converted into a *`NodeList`* through `document.querySelectorAll` and returned. If `selection` is a *`Node`*, it is wrapped into a newly created array and returned. *`Array`*, *`NodeList`* and *`HTMLCollection`* are returned as-is. Invalid selections return no result.

### `U.on(selection, callback, event, options)`

**Returns** *void*

**Parameters**
- `selection`: *`String`* | *`Node`* | *`Array<Node>`* | *`NodeList`* | *`HTMLCollection`* See [`select(selection)`](#uselectselection)
- `callback`: *`Function`* The callback function attached to the event listener.
- (Optional) `event`: *`String`* Name of the event, defaults to `click`.
- (Optional) `options`: *`Object`* | *`Boolean`* The `options` object passed to `addEventListener`. If `true`, it uses `{ once: true }` as options.

**Description**
Attaches a callback function to one or several elements, depending on the selection. A shorthand for `element.addEventListener()`.

**Example**
```js
U.on(".disappear", 
    ev => ev.target.style.display = "none",
    "mouseover",
    true
);
```

### `U.print(selection, content)`

**Returns** *void*

**Parameters**
- `selection`: *`String`* | *`Node`* | *`Array<Node>`* | *`NodeList`* | *`HTMLCollection`* See [`select(selection)`](#uselectselection)
- `content`: *`Node`* | *`Array`* | *`NodeList`* | *`HTMLCollection`* Elements to be appended to the selection(s)

**Description**
Appends the content to the selections(s). If there are more than one element in the selection, clones are appended instead. **Note: cloned nodes do not retain their event listeners.**

### `U.html(string)`

**Returns** *`Node`*

**Parameters**
- `string`: *`String`* A single string in the format of html.

**Description**
Parses the string as a document fragment and returns it.

**Example**
```js
U.print("#main", U.html("<img src='./files/1.png'>"));
```

### `U.include(passageTitle)`

**Returns** *`String`*

**Parameters**
- PassageTitle: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

**Should only be used in passages as template literals** to include the content of another passage. The script of the associated passage would also be ran when included. More than one passage can be included through several `U.include` calls. A passage can be also included more than once, in which case, the associated script will run more than once. Circular inclusions will result in errors.

**Example**
```html
<p>Enemies encountered!</p>
<div class="combat-ui">${U.include("combatUI")}</div>
```

## Save

### `U.Save.save(slot, savename)`

**Returns** *`Promise<Boolean>`*

**Parameters**
- `slot`: *`String`* Filename to be saved in the `/saves/` directory as a .json file.
- (Optional)`savename`: *`String`* Display name for the save to be included in the save file. Defaults to "Autosave".

**Description**

**Is Async.** Saves a specific game State into a .json file. Existing save under the same slot will be overwritten. Returns `true` if successful.

If `slot` is undefined or *falsy*, a number starting from 1 will be used instead. The number will increment until there is no filename collision.

### `U.Save.saveData(gameData, slot, savename)`

**Returns** *`Promise<Boolean>`*

**Parameters**
- `gameData`: *`Object`* Game State object.
- `slot`: *`String`* Filename to be saved in the `/saves/` directory as a .json file.
- `savename`: *`String`* Display name for the save to be included in the save file.

**Description**

**Is Async.** Saves a specific game State into a .json file. Existing save under the same slot will be overwritten. Returns `true` if successful. Usually not needed, use [U.Save.save](#usavesaveslot-savename) instead.

### `U.Save.load(slot)`

**Returns** *`Promise<void>`*

**Parameters**
- `slot`: *`String`* Filename of a .json file in the `/saves/` directory. `.json` extension not included.

**Description**

**Is Async.** Loads the State from the save file and play its current passage.

### `U.Save.loadData(gameData)`

**Returns** *`void`*

**Parameters**
- `gameData`: *`Object`* Game State object.

**Description**

Loads a State object and play its current passage. Usually not needed. Use [U.Save.load](#usaveloadslot) instead.

### `U.Save.deleteSave(slot)`

**Returns** *`Promise<Boolean>`*

**Parameters**
- `slot`: *`String`* Filename of a .json file in the `/saves/` directory. `.json` extension not included.

**Description**

**Is Async.** Deletes the specified json file in the `/saves/` directory. Returns `true` if successful.

### `U.Save.getSaves(metadata)`

**Returns** *`Promise<Array>`*

**Parameters**
- (Optional)`metadata`: *`Boolean`* Defaults to `true`. 

**Description**

**Is Async.**  Returns the parsed content of all .json files in the `/saves/` directory in an Array. If `metadata` is `true`, the filenames and the saves' metadata will be returned instead.

**Example**
```js
// U.Save.getSaves(false) return
[{
    passage: "Start",
    variables: {},
    metadata: {
        savename: "New Save",
        version: "1.0"
    },
    serial: 0,
    itemDefs: Map,
    quests: Map
}]
// U.Save.getSaves(true) return
[{
    filename: "1",
    savename: "New Save",
    version: "1.0"
}]
```

## Dialog
A built in modal useful to display content on top of the current passage. Such as save/load menu, status screen, inventory.

### `U.Dialog.loadPassage(passageTitle)`

**Returns** `U.Dialog`

**Parameters**
- `passageTitle`: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

Replaces the content of dialog element with the specified passage. Executes any corresponding script. Returns Dialog for chaining.

**Example**
```js
U.Dialog.loadPassage("save").open();
```

### `U.Dialog.load(content)`

**Returns** `U.Dialog`

**Parameters**
- `content`: *`Node`* | *`Array`* | *`NodeList`* | *`HTMLCollection`* Elements to be displayed in the dialog.

**Description**

Replaces the content of dialog element with provided content. Returns Dialog for chaining.

### `U.Dialog.append(content)`

**Returns** `U.Dialog`

**Parameters**
- `content`: *`Node`* | *`Array`* | *`NodeList`* | *`HTMLCollection`* Elements to be displayed in the dialog.

**Description**

Appends the content of dialog element with provided content. Returns Dialog for chaining.

**Example**
```js
U.Dialog.loadPassage("useful-information")
    .append(U.html("<p>Actually, ignore that.</p>"))
    .open();
```

### `U.Dialog.open()`

**Returns** `U.Dialog`

**Description**

Displays the dialog. Returns Dialog for chaining.

### `U.Dialog.close()`

**Returns** `U.Dialog`

**Description**

Hides the dialog. The dialog can also be closed by clicking outside of it. Returns Dialog for chaining.

### `U.Dialog.clear()`

**Returns** `U.Dialog`

**Description**

Removes all contents of the dialog element.

### `U.Dialog.element` `<Getter>`

**Returns** *`Node`*

**Description**

Returns `#dialog`, which is the modal element.

## Note
A notifications queue for displaying messages to the user. The notification can be set to dismiss automatically after some time. The user can dismiss a notification at any time by clicking on the notificattion.

### `U.Note.push(content, type, duration)`

**Returns** `U.Note`

**Parameters**
- `content`: *`Node`* | *`Array`* | *`NodeList`* | *`HTMLCollection`* Elements to be displayed in the notification.
- (Optional) `type`: *`String`* | `null` Class of the notification. Can be `"warning"`, `"error"`, `"success"` or `null`. If `null`, no class will be added to the notification.
- (Optional) `duration`: *`Number`* Time in milliseconds until the notification is automatically dismissed. If falsy or undefined, the notification will be displayed until manually dismissed.

**Description**

Places the message into the end of the queue and displays it if none are being displayed. Returns `Note` for chaining.

### `U.Note.dismiss(c)`

**Returns** `U.Note`

**Description**

Attempts to dismiss the current notification. Returns `Note` for chaining.

### `U.Note.clear()`

**Returns** `U.Note`

**Description**

Removes all messages in the queue and attempts to dismiss the current message. Returns `Note` for chaining.

## Layered
A generic paperdoll system for layering images on top of each other. Useful for compositing multiple transparent images into a single image.

### `U.Layered.create(id, ratio, options)`

**Returns** *`Layered`* object

**Parameters**
- `id`: *`String`* ID of the Layered element when displayed.
- `ratio`: *`Number`* Aspect ratio of the element.
- (Optional) `options`: *`Object`*: An object with any of the following properties:
  - (Optional) `classes`: *`Array<String>`* List of classes to be added to the Layered element.
  - (Optional) `layers`: *`Array<Object>`* List of layer objects to be added to the Layered element. See Description for details. Unless already pre-defined, recommend chaining `.addLayer` methods instead. 

**Description**

Creates a new Layered object and returns it.

A Layered object has the following properties:
- `data` Contains the definitions of the object.
  - `id`: *`String`*: ID of the Layered element when displayed.
  - `ratio`: *`Number`*: Aspect ratio of the element.
  - `classes`: *`Array<String>`* List of classes the Layered element should have.
  - `layers`: *`Array<Object>`* List of layers the Layered element should have.

A layer object has the following properties:
- `id`: *`String`* Unique ID used for removing the layer when needed.
- `src`: *`String`* URL to the image file.
- `z`: *`Number`* | *`String`* z-index of the layer. A higher z-index places above the layers with lower z-index.
- `classes`: *`Array<String>`* List of classes the layer `<img>` element should have.
- (Optional) `position`: *`Object`* | `false` x and y offset of the layer from the top left of its parent.
  - (Optional) `x`: *`Number`* Horizontal offset, in %.
  - (Optional) `y`: *`Number`* Vertical offset, in %.
- (Optional) `transform`: *`Object`* | `false`
  - (Optional) `x` : *`Number`* Horizontal translate, in %.
  - (Optional) `y`: *`Number`* Vertical translate, in %.
  - (Optional) `scale`: *`Number` Scale, from 0 to 1.
  - (Optional) `rotate`: *`Number` Rotation, clockwise, in degrees.

**Example**
```js
const playerAvatar = U.Layered.create(
    "player-avatar",
    3 / 4,
    {
        classes: ["avatar", "glowing"],
        layers: [
            {
                id: "base",
                src: "./images/avatar/base.png",
                z: 0,
                classes: []
            },
            {
                id: "face",
                src: "./images/avatar/face.png",
                z: 1,
                classes: []
            },
            ]
    }
);
U.print("#main", playerAvatar.element);
```
### `<Layered>.addLayer(id, src, z, options)`

**Returns** `<Layered>` object

**Parameters**
- `id`: *`String`* Unique ID used for removing the layer when needed.
- `src`: *`String`* URL to the image file.
- (Optional) `z`: *`Number`* | *`String`* z-index of the layer. A higher z-index places above the layers with lower z-index. Defaults to 0.
- (Optional) `options`: *`Object`*: An object with any of the following properties:
  - (Optional) `classes`: *`Array<String>`* List of classes to be added to the layer `<img>` element.
  - (Optional) `position`: *`Object`* | `false` x and y offset of the layer from the top left of its parent.
    - (Optional) `x`: *`Number`* Horizontal offset, in %.
    - (Optional) `y`: *`Number`* Vertical offset, in %.
  - (Optional) `transform`: *`Object`* | `false`
    - (Optional) `x` : *`Number`* Horizontal translate, in %.
    - (Optional) `y`: *`Number`* Vertical translate, in %.
    - (Optional) `scale`: *`Number` Scale, from 0 to 1.
    - (Optional) `rotate`: *`Number` Rotation, clockwise, in degrees.

**Description**

Creates a layer object and adds it to the `<Layered>` object's `.data.layers` array. Returns the `<Layered>` object for chaining. **Note: This does not automatically update the element**

**Example**
```js
const playerAvatar = U.Layered.create("player-avatar", 3 / 4)
    .addLayer("base", "./images/avatar/base.png", 0)
    .addLayer("face", "./images/avatar/face.png", 1);
U.print("#main", playerAvatar.element);
```

### `<Layered>.removeLayer(id)`

**Returns** `<Layered>` object

**Parameters**
- `id`: *`String`* Unique ID of the layer to be removed.

**Description**

Removes the layer object from the `<Layered>` object's `.data.layers` array. Returns the `<Layered>` object for chaining. **Note: This does not automatically update the element**

### `<Layered>.element` `<Getter>`

**Returns** *`Node`*

**Description**

A `<div>` element containing all layers of the `<Layered>` object. **Note: This element is created when the getter is called. This element does not update automatically when the `<Layered>` object is modified.**

## Inv
A basic inventory system that supports both predefining items and creating new items during gameplay.

### `U.Inv.create(...items)`

**Returns** `<Inv>` object

**Parameters**
- (Optional) `items`: *`Object[]`* Items that are in the inventory when created.

**Description**

Creates a new `<Inv>` object and returns it.

**Example**
```js
// New inventory with 1 rod and 2 eggs already inside
// Assuming both rod and egg are defined
const inventory = U.Inv.create({ uid: "rod" }, { uid: "egg", amount: 2 });
```

### `U.Inv.defItem(def)`

**Returns** `<Item>` object

**Parameters**
- `def`: *`Object`* An object representing the item being defined, it should have the following properties:
  - `uid`: *`String`* The unique identifier for this type of item. Items with the same `uid` are identical.
  - (Optional) `name`: *`String`* Its value can be fetched through the `<Item>` object's `name` getter.
  - (Optional) Any other properties

**Description**

Defines a new items and registers it as static data. This can later be retrieved through `U.Inv.getItem(uid)` or `<Item>.def`. Due the registered items being static, `U.Inv.defItem` should only be used during initialization. Returns a new `<Item>` object of the defined item UID with the amount of 1.

**Example**
```js
// Init
U.Inv.defItem({
    uid: "rod",
    name: "Rod",
    weight: 10,
    value: 100,
    compontents: [["steel", 10], ["plastic", 2]]
});
V.inventory.add("rod", 2);
```

### `U.Inv.defItemCustom(def, customUID)`

**Returns** `<Item>` object

**Parameters**
- `def`: *`Object`* An object representing the item being defined, it should have the following properties:
  - `uid`: *`String`* The unique identifier for this type of item. Items with the same `uid` are identical.
  - (Optional) `name`: *`String`* Its value can be fetched through the `<Item>` object's `name` getter.
  - (Optional) Any other properties
- (Optional) `customUID`: *`String`* A new UID for the defined item, it should be unique and does not collide with an existing item. If omitted, a new UID is automatically generated based on the `def` object's UID property with "#" and an incrementing serial number appeneded.

**Description**

Makes the defined item into a custom item by giving it a new ID and registering it into the game's state, which makes it viable for defining items during gameplay. Returns a new `<Item>` object of with its new UID and the amount of 1.

As all items with the same UID are recognized as the same item by the system. This method is useful for situations like non-stackable items, items with durability or items with variations.

**Note: Items defined through `U.Inv.defItemCustom` are stored indefinitely in the State. If frequently used during gameplay, it is recommended to setup garbage collection periodically call [`U.Inv.gc`](#uinvgccheckexist).**

**Example**
```js
const rod = U.Inv.getItem("rod");
const rodCustomItem = U.Inv.defItemCustom({...rod});
rodCustomItem.def.value = 50;
console.log(rod.uid, rod.value); // "rod", 100
console.log(rodCustomItem.def.uid, rodCustomItem.def.value); // "rod#1", 50
```

### `U.Inv.getItem(uid)`

**Returns** *`Object`*

**Parameters**
- `uid`: *`String`* The unique identifier of the type of item.

**Description**

Returns the object defined through `U.Inv.defItem` or `U.Inv.defItemCustom`. This is identical to accessing an `<Item>` object with the same uid's `def` getter.

**Example**
```js
console.log(U.Inv.getItem("rod")); // { uid: "rod", name: "Rod"... }
V.inventory.add("rod");
const rodItem = V.inventory.get("rod");
console.log(U.Inv.getItem("rod") === rodItem.def); // True
```

### `U.Inv.gc(checkExist)`

**Return** *void*

**Parameters**
- `checkExist`: *`Function`* A callback function that takes the item's UID as it's first parameter and returns a boolean value representing whether the type of item still exists in the game or not. Callback parameters:

**Description**

All items defined through [`U.Inv.defItemCustom`](#uinvdefitemcustomdef-customuid) are stored indefinitely within the State. This can cause save bloating in the long term. This method goes through all stored custom items, and if the callback function returns a falsy value, the item is removed from the State.

**Example**
```js
const checker = function(uid){
    const inventories = [V.inventory, V.storageChest];
    const equipmentSlots = [V.player.equipment.weapon, V.player.equipment.armor];
    return inventories.some(inv => inv.get(uid))
        || equipmentSlots.some(slot => slot.uid === uid);
}
U.Inv.gc(checker);
```

### `<Inv>.add(uid, amount)`

**Returns** `<Inv>` object

**Parameters**
- `uid`: *`String`* The unique identifier of the type of item.
- (Optional) `amount`: *`Number`* The amount of item to be added. Defaults to 1.

**Description**

Adds the amount of the defined item into the inventory. Returns the `<Inv>` object for chaining.

### `<Inv>.remove(uid, amount)`

**Returns** `<Inv>` object

**Parameters**
- `uid`: *`String`* The unique identifier of the type of item.
- (Optional) `amount`: *`Number`* The amount of item to be removed. Defaults to `Infinity`.

**Description**

Removes the amount of the defined item from the inventory. Returns the `<Inv>` object for chaining.

### `<Inv>.get(uid)`

**Returns** `<Item>` object | *void*

**Parameters**
- `uid`: *`String`* The unique identifier of the type of item.

**Description**

Fetches the `<Item>` object with matching `uid` from the Inventory. If it does not exist, *void* is returned.

An `<Item>` object has the following properties:
- `uid`: *`String`* The unique identifier of the type of item.
- `amount`: *`Number`* The amount of the type of item it represents.

### `<Inv>.count(uid)`

**Returns** *`Number`*

**Parameters**
- `uid`: *`String`* The unique identifier of the type of item to be counted.

**Description**

Returns the amount of item with matching uid within the inventory. `0` if it does not exist in the inventory.

### `<Inv>.xfer(target, uid, amount)`

**Returns** `<Item>` object

**Parameters**
- `target`: *`<Inv> object`* The target inventory that receives the items.
- `uid`: *`String`* The unique identifier of the type of item to be transferred.
- (Optional) `amount`: The amount of the type of item to be transferred, defaults to 1.

**Description**

Transfers the type and amount of item from one inventory to another. Cannot transfer more items than what currently exists in the source inventory. Returns an `<Item>` object with the uid and the amount of items transfered. Even if none are transferred, an `<Item>` object with amount 0 is returned.

### `<Item>.def` `<Getter>`

**Returns** `<Item>` object 

**Description**

Returns the object defined through `U.Inv.defItem` or `U.Inv.defItemCustom` with matching `uid` of the `<Item>` object. This is identical to using `U.Inv.getItem` with the same uid.

### `<Item>.name` `<Getter>`

**Returns** *`<String>`*

**Description**

Returns the `name` property of the item definition object. Similar to `<Item.def.name>`. However, if the `name` property does not exist, the item's `uid` is returned instead.

## Quest