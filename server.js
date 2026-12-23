"use strict";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import { exec } from "node:child_process";

const app = express();
const BASE_DIR = import.meta.dirname;
const DATA_DIR = path.join(BASE_DIR, "data");
const saveDirectory = path.join(BASE_DIR, "saves");
const passageDirectory = path.join(DATA_DIR, "passages");

app.use(express.static(BASE_DIR));
app.use(express.raw({ type: "application/json", limit: "10mb" }));

app.get("/api/meta", async (req, res) => {
    try {
        const metadata = await fs.promises.readFile(path.join(DATA_DIR, "meta.json"), "utf8");
        res.type("application/json").send(metadata);
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to read metadata");
    }
});

app.get("/api/passages", async (req, res) => {
    try {
        const passageFiles = (await fs.promises.readdir(passageDirectory, { recursive: true })).filter(filename => filename.endsWith(".html"));
        const fileContents = await Promise.all(passageFiles.map(filename => fs.promises.readFile(path.join(passageDirectory, filename), "utf8")));
        const passages = {};
        passageFiles.forEach((filename, index) => {
            const title = path.basename(filename, ".html");
            passages[title] = { title, content: fileContents[index] };
        });
        res.json(passages);
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to read passage directory");
    }
});

app.get("/api/passageScripts", async (req, res) => {
    try {
        const scriptFiles = await fs.promises.readdir(passageDirectory, { recursive: true });
        const scripts = scriptFiles.filter(filename => filename.endsWith(".js")).map(scriptFile => ({ title: path.basename(scriptFile, ".js"), url: `/data/passages/${scriptFile}` }));
        res.json(scripts);
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to read passage directory");
    }
});

app.get("/api/interface", async (req, res) => {
    try {
        //const storyInterface = await fs.promises.readFile(path.join(DATA_DIR, "interface.html"), "utf8");
        //res.type("html").send(storyInterface);
        res.sendFile(path.join(DATA_DIR, "interface.html"));
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to read story interface");
    }
});

app.get("/api/saves/:info", async (req, res) => {
    try {
        await fs.promises.mkdir(saveDirectory, { recursive: true });
        const saveFilenames = (await fs.promises.readdir(saveDirectory)).filter(filename => filename.endsWith(".json"));
        const saveFiles = await Promise.all(saveFilenames.map(filename => fs.promises.readFile(path.join(saveDirectory, filename), "utf8")));
        if (req.params.info === "metadata") {
            const metadatas = saveFiles.map((saveFile, index) => ({ filename: path.basename(saveFilenames[index], ".json"), ...JSON.parse(saveFile).metadata }));
            res.json(metadatas);
        }
        else res.json(saveFiles.map(saveFile => JSON.parse(saveFile)));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to get saves" });
    }
});

app.delete("/api/save/:savename", async (req, res) => {
    try {
        const savename = path.basename(req.params.savename);
        const file = path.join(saveDirectory, `${savename}.json`);
        await fs.promises.unlink(file);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        if (err.code === "ENOENT") return res.status(404).json({ error: "Save not found" });
        res.status(500).json({ error: "Failed to delete save" });
    }
});

app.post("/api/save/:savename", async (req, res) => {
    try {
        const savename = path.basename(req.params.savename);
        const file = path.join(saveDirectory, `${savename}.json`);
        await fs.promises.mkdir(saveDirectory, { recursive: true });
        //Using express.raw
        await fs.promises.writeFile(file, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save game" });
    }
});

app.get("/api/save/:savename", async (req, res) => {
    try {
        const savename = path.basename(req.params.savename);
        const file = path.join(saveDirectory, `${savename}.json`);
        res.type("json").sendFile(file);
    } catch (err) {
        console.error(err);
        if (err.code === "ENOENT") return res.status(404).json({ error: "Save not found" });
        res.status(500).json({ error: "Failed to load save" });
    }
});

const server = app.listen(9200, "127.0.0.1", () => {
    const port = server.address().port;
    console.log(`Running on port ${port}`);
    exec(`start http://localhost:${port}/index.html`);
});