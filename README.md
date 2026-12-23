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
├─ data/ ----------------Game specific content
│  ├─ passages/ ---------Passages and passage scripts
│  │  ├─ Start.html -----Example passage
│  │  ├─ Start.js -------Example passage script
│  │  ├─ save.html ------Default save interface
│  │  └─ save.js --------Default save script
│  ├─ passages/
│  ├─ stylesheets/ ------Stylesheets
│  ├─ interface.html ----Game interface
│  ├─ interface.js ------Interface scripts
│  ├─ init.js -----------Script that runs on startup
│  ├─ meta.json ---------Game configuration
│  └─ style.css ---------Main Stylesheet
├─ scripts/  ------------SugarLite internal modules
├─ game.js --------------SugarLite main game runtime
├─ server.js ------------Node.js local server
├─ index.html -----------Main HTML
└─ package.json ---------Node.js configuration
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
9. Run `npm start` to launch the server. The game should automatically open in your browser, if not, visit `localhost:9200`. If port 9200 is in use, replace 9200 with another number in `server.js`. During development, you may reload the webpage without restarting the server to see changes. Do note that SugarLite automatically saves and loads from sessionStorage. To force a "hard restart", use the Restart button in the default interface or run `sessionStorage.clear()` in your browser's console.

# Documentation
- [CORE structure](#core-structure)
- [Utility API](#utility-api)
  - [Save](#save)
  - [Dialog]
  - [Notification]
  - [Layered(Paperdoll)]
  - [Inventory]
  - [Quest]
- [Guides]
  - [Template literals]
  - [Game startup and passage rendering order]
  - [Using stylesheets]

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
Used by the default save interface `/data/save.html` & `/data/save.js` to store metadatas of currently existing saves.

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

### `U.playPassage(passageTitle)`

**Returns** *none*

**Parameters**
- `passageTitle`: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

The main method for navigating from one passage to another.

Renders the specified passage onto the `id="main` element. Runs its associated script is available. Saves State into sessionStorage.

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

If `selection` is a string, it is converted into a *`NodeList`* through `document.querySelectorAll` and returned. If `selection` is a *`Node`*, it is wrapped into a newly created array and returned. *`Array`*, *`NodeList`* and *`HTMLCollection`* are returned as-is. Otherwise, *none* is returned.

### `U.on(selection, callback, event, options)`

**Returns** *none*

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
    "hover",
    true
);
```

### `U.print(selection, content)`

**Returns** *none*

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
Parses the string as an document fragment and returns it.

**Example**
```js
U.print("#main", U.html("<img src='./files/1.png'>"));
```

### `U.include(passageTitle)`

**Returns** *`String`*

**Parameters**
- PassageTitle: *`String`* The name of the passage, based on its filename. For example, the passageTitle of `Start.html` is `Start`.

**Description**

**Should only be used in passages as template literals** to include the content of another passage. The script of the associated passage would also be ran when included. More than one passage can be included and a passage can be included more than once. However circular inclusions will result in errors.

**Example**
```html
<p>Enemies encountered!</p>
<div class="combat-ui">${U.include("combatUI")}</div>
```

## Save

### `U.Save.save(slot, savename)`

**Returns** *`Boolean`*

**Parameters**
- `slot`: *`String`* Filename to be saved in the `/saves/` directory as a .json file.
- (Optional)`savename`: *`String`* Display name for the save to be included in the save file. Defaults to "Autosave".

**Description**

**Is Async.** Saves a specific game State into a .json file. Existing save under the same slot will be overwritten. Returns `true` if successful.

If `slot` is undefined or falsy, a number starting from 1 will be used instead. The number will increment until there is no filename collision.

### `U.Save.saveData(gameData, slot, savename)`

**Returns** *`Boolean`*

**Parameters**
- `gameData`: *`Object`* Game State object.
- `slot`: *`String`* Filename to be saved in the `/saves/` directory as a .json file.
- `savename`: *`String`* Display name for the save to be included in the save file.

**Description**

**Is Async.** Saves a specific game State into a .json file. Existing save under the same slot will be overwritten. Returns `true` if successful. Usually not needed, use [U.Save.save](#usavesaveslot-savename) instead.

### `U.Save.load(slot)`

**Returns** *none*

**Parameters**
- `slot`: *`String`* Filename of a .json file in the `/saves/` directory. `.json` extension not included.

**Description**

**Is Async.** Loads the State from the save file and play its current passage.

### `U.Save.loadData(gameData)`

**Returns** *none*

**Parameters**
- `gameData`: *`Object`* Game State object.

**Description**

**Is Async.** Loads a State object and play its current passage. Usually not needed. Use [U.Save.load](#usaveloadslot) instead.

### `U.Save.deleteSave(slot)`

**Returns** *Boolean*

**Parameters**
- `slot`: *`String`* Filename of a .json file in the `/saves/` directory. `.json` extension not included.

**Description**

**Is Async.** Deletes the specified json file in the `/saves/` directory. Returns `true` if successful.

### `U.Save.getSaves(metadata)`

**Returns** *`Array`*

**Parameters**
- (Optional)`metadata`: *`Boolean`* Defaults to `true`. 

**Description**
**Is Async.**  Returns the parsed content of all .json files in the `/saves/` directory in an Array. If `metadata` is `true`, only the saves' metadata will be returned instead.