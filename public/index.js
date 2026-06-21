"use strict";
/**
 * @type {HTMLFormElement}
 */
const form = document.getElementById("sj-form");
/**
 * @type {HTMLInputElement}
 */
const address = document.getElementById("sj-address");
/**
 * @type {HTMLInputElement}
 */
const searchEngine = document.getElementById("sj-search-engine");
/**
 * @type {HTMLParagraphElement}
 */
const error = document.getElementById("sj-error");
/**
 * @type {HTMLPreElement}
 */
const errorCode = document.getElementById("sj-error-code");

const sidebar = document.getElementById("sj-sidebar");
const sidebarToggle = document.getElementById("sj-sidebar-toggle");
const sidebarToggleFrame = document.getElementById("sj-sidebar-toggle-frame");
const sidebarClose = document.getElementById("sj-sidebar-close");
const sidebarOverlay = document.getElementById("sj-sidebar-overlay");
const sidebarButtons = document.querySelectorAll(".sidebar-button");

function openSidebar() {
	sidebar?.classList.add("open");
	sidebarOverlay?.removeAttribute("hidden");
	sidebarOverlay?.classList.add("visible");
}

function closeSidebar() {
	sidebar?.classList.remove("open");
	sidebarOverlay?.classList.remove("visible");
	if (sidebarOverlay) {
		sidebarOverlay.addEventListener(
			"transitionend",
			() => {
				if (!sidebarOverlay.classList.contains("visible")) {
					sidebarOverlay.setAttribute("hidden", "");
				}
			},
			{ once: true }
		);
	}
}

const gamesPanel = document.querySelector(".sidebar-games-panel");
const mainPanel = document.querySelector(".sidebar-main-panel");
const sidebarBack = document.getElementById("sj-sidebar-back");

function showGamesPanel() {
	mainPanel?.setAttribute("hidden", "");
	gamesPanel?.removeAttribute("hidden");
}

function showMainPanel() {
	gamesPanel?.setAttribute("hidden", "");
	mainPanel?.removeAttribute("hidden");
}

async function navigateHome() {
	const frame = document.getElementById("sj-frame");
	if (frame) frame.remove();
	updateFrameToggleVisibility();
	window.location.href = window.location.origin + window.location.pathname;
}

async function navigateToUrl(urlValue) {
	const frame = document.getElementById("sj-frame");
	if (frame) frame.remove();
	const newAddress = document.getElementById("sj-address");
	if (newAddress) newAddress.value = urlValue;
	const url = search(urlValue, searchEngine.value);
	let wispUrl =
		(location.protocol === "https:" ? "wss" : "ws") + "://" + location.host + "/wisp/";
	if ((await connection.getTransport()) !== "/libcurl/index.mjs") {
		await connection.setTransport("/libcurl/index.mjs", [{ websocket: wispUrl }]);
	}
	const newFrame = scramjet.createFrame();
	newFrame.frame.id = "sj-frame";
	document.body.appendChild(newFrame.frame);
	newFrame.go(url);
	updateFrameToggleVisibility();
}

sidebarToggle?.addEventListener("click", () => {
	showMainPanel();
	openSidebar();
});
sidebarClose?.addEventListener("click", closeSidebar);
sidebarOverlay?.addEventListener("click", closeSidebar);
sidebarBack?.addEventListener("click", showMainPanel);
sidebarButtons.forEach((button) => {
	button.addEventListener("click", async () => {
		const action = button.dataset.action;
		if (action === "home") {
			navigateHome();
			return;
		}
		if (action === "open-games") {
			showGamesPanel();
			return;
		}
		const searchTerm = button.dataset.search?.trim();
		if (searchTerm) {
			const frame = document.getElementById("sj-frame");
			if (frame) frame.remove();
			if (address) address.value = searchTerm;
			form.requestSubmit();
			closeSidebar();
			return;
		}
		const url = button.dataset.url?.trim();
		if (url) {
			if (button.dataset.external === "true") {
				window.open(url, "_blank");
			} else {
				await navigateToUrl(url);
			}
			closeSidebar();
		}
	});
});

sidebarToggleFrame?.addEventListener("click", () => {
	showMainPanel();
	openSidebar();
});

function updateFrameToggleVisibility() {
	const frame = document.getElementById("sj-frame");
	const page = document.querySelector('.page-content');
	if (frame) {
		sidebarToggleFrame?.removeAttribute("hidden");
		if (page) page.style.display = 'none';
		try {
			frame.style.zIndex = '10000';
			frame.style.position = 'fixed';
			frame.style.top = '0';
			frame.style.left = '0';
			frame.style.width = '100vw';
			frame.style.height = '100vh';
		} catch (e) {}
	} else {
		sidebarToggleFrame?.setAttribute("hidden", "");
		if (page) page.style.display = '';
	}
}

const { ScramjetController } = $scramjetLoadController();

const scramjet = new ScramjetController({
	files: {
		wasm: "/scram/scramjet.wasm.wasm",
		all: "/scram/scramjet.all.js",
		sync: "/scram/scramjet.sync.js",
	},
});

scramjet.init();

document.title = "VENERABLE";
const headerTitle = document.querySelector(".header-center h1");
if (headerTitle) headerTitle.textContent = "VENERABLE";

const connection = new BareMux.BareMuxConnection("/baremux/worker.js");

form.addEventListener("submit", async (event) => {
	event.preventDefault();

	try {
		await registerSW();
	} catch (err) {
		error.textContent = "Failed to register service worker.";
		errorCode.textContent = err.toString();
		throw err;
	}

	const url = search(address.value, searchEngine.value);

	let wispUrl =
		(location.protocol === "https:" ? "wss" : "ws") +
		"://" +
		location.host +
		"/wisp/";
	if ((await connection.getTransport()) !== "/libcurl/index.mjs") {
		await connection.setTransport("/libcurl/index.mjs", [
			{ websocket: wispUrl },
		]);
	}
	const frame = scramjet.createFrame();
	frame.frame.id = "sj-frame";
	document.body.appendChild(frame.frame);
	frame.go(url);
	updateFrameToggleVisibility();
});
