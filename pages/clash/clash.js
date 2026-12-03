(function () {
    "use strict";

    // Shows the slots of the clash server as reported to the ChuntFM API and
    // plays the listen stream of every slot that is switched on.

    var POLL_SECONDS = 5;

    var config = window.SITE_CONFIG || {};
    var url = ((config.api || {}).base || "") + "/fm/channels/clash/slots";

    var statusEl = document.getElementById("clash-status");
    var slotsEl = document.getElementById("clash-slots");
    if (!statusEl || !slotsEl) return;

    var rows = {};
    var tbody = null;
    var left = false;

    function cell(tr, text) {
        var td = document.createElement("td");
        if (text) td.textContent = text;
        tr.appendChild(td);
        return td;
    }

    function buildTable() {
        var table = document.createElement("table");
        table.className = "clash-table";
        var head = document.createElement("tr");
        var titles = ["Mount", "State", "Listen", "Volume"];
        for (var i = 0; i < titles.length; i++) {
            var th = document.createElement("th");
            th.textContent = titles[i];
            head.appendChild(th);
        }
        var thead = document.createElement("thead");
        thead.appendChild(head);
        table.appendChild(thead);
        tbody = document.createElement("tbody");
        table.appendChild(tbody);
        slotsEl.appendChild(table);
    }

    function startAudio(row) {
        row.audio.src = row.listenUrl + "?t=" + Date.now();
        row.playing = true;
        var started = row.audio.play();
        if (started && started.catch) {
            started.catch(function () { row.playing = false; });
        }
    }

    function stopAudio(row) {
        row.playing = false;
        row.audio.pause();
        row.audio.removeAttribute("src");
        row.audio.load();
    }

    // Plays a slot while it is switched on and live, and stops it otherwise.
    function syncAudio(row) {
        var shouldPlay = row.wanted && row.live && !!row.listenUrl;
        if (shouldPlay && !row.playing) {
            startAudio(row);
        } else if (!shouldPlay && row.playing) {
            stopAudio(row);
        }
    }

    function makeRow(mount) {
        var row = {
            mount: mount,
            live: false,
            wanted: false,
            playing: false,
            listenUrl: null,
            audio: new Audio(),
            tr: document.createElement("tr")
        };
        row.audio.preload = "none";

        cell(row.tr, mount);
        row.stateCell = cell(row.tr, "");

        var label = document.createElement("label");
        var box = document.createElement("input");
        box.type = "checkbox";
        box.setAttribute("aria-label", "Listen to " + mount);
        label.appendChild(box);
        label.appendChild(document.createTextNode(" on"));
        cell(row.tr).appendChild(label);

        var volume = document.createElement("input");
        volume.type = "range";
        volume.min = "0";
        volume.max = "1";
        volume.step = "0.05";
        volume.value = "1";
        volume.setAttribute("aria-label", "Volume of " + mount);
        cell(row.tr).appendChild(volume);

        box.addEventListener("change", function () {
            row.wanted = box.checked;
            syncAudio(row);
        });
        volume.addEventListener("input", function () {
            row.audio.volume = parseFloat(volume.value);
        });

        // A stream that ends or fails is started again at the next report
        function dropped() { row.playing = false; }
        row.audio.addEventListener("ended", dropped);
        row.audio.addEventListener("error", dropped);

        tbody.appendChild(row.tr);
        return row;
    }

    function setState(row, text) {
        row.stateCell.textContent = text;
        row.stateCell.className = text === "live" ? "clash-live" : "";
    }

    function setConnect(name, value) {
        var el = document.querySelector('[data-clash="' + name + '"]');
        if (el) el.textContent = value === null || value === undefined || value === "" ? "unknown" : String(value);
    }

    function render(data) {
        if (left) return;
        if (!tbody) buildTable();

        setConnect("host", data.host);
        setConnect("ip", data.ip);
        setConnect("port", data.port);
        setConnect("user", data.user);

        var seen = {};
        var liveCount = 0;
        for (var i = 0; i < data.slots.length; i++) {
            var slot = data.slots[i];
            seen[slot.mount] = true;
            var row = rows[slot.mount] || (rows[slot.mount] = makeRow(slot.mount));
            row.listenUrl = slot.listen_url;
            if (data.stale) {
                // The last known state stays as it is, players keep running
                setState(row, "unknown");
                continue;
            }
            row.live = slot.live;
            if (slot.live) liveCount++;
            setState(row, slot.live ? "live" : "free");
            syncAudio(row);
        }

        for (var mount in rows) {
            if (rows.hasOwnProperty(mount) && !seen[mount]) {
                stopAudio(rows[mount]);
                tbody.removeChild(rows[mount].tr);
                delete rows[mount];
            }
        }

        if (!data.updated_at) {
            statusEl.textContent = "The clash server has not reported yet.";
        } else if (data.stale) {
            statusEl.textContent = "The clash server is not reporting. Last report at " +
                new Date(data.updated_at).toLocaleTimeString() + ".";
        } else {
            statusEl.textContent = liveCount + " of " + data.slots.length + " slots live.";
        }
    }

    function poll() {
        fetch(url, { cache: "no-store" })
            .then(function (response) {
                if (!response.ok) throw new Error("HTTP " + response.status);
                return response.json();
            })
            .then(render)
            .catch(function () {
                if (!left) statusEl.textContent = "The ChuntFM API cannot be reached.";
            });
    }

    var timer = setInterval(poll, POLL_SECONDS * 1000);
    poll();

    window.addEventListener("chunt:page-leave", function leave() {
        left = true;
        clearInterval(timer);
        for (var mount in rows) {
            if (rows.hasOwnProperty(mount)) stopAudio(rows[mount]);
        }
        window.removeEventListener("chunt:page-leave", leave);
    });
})();
