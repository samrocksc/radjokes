const getRADomInt = (min, max) => {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.round(Math.random() * (max - min) + min); //The maximum is exclusive and the minimum is inclusive
};

const button = document.body.querySelector(".possum");

button.addEventListener("click", () => {
  gtag("event", "cool", {});
});

const swapImage = () =>
  document
    .getElementById("awesome")
    .setAttribute("src", `/assets/${getRADomInt(1, 8)}.jpg`);

const jokes = [
  "<h2>I'm a big fan of whiteboards. I find them quite....re-markable.</h2>",
  "<h2>I ate a clock yesterday, it was very time-consuming.</h2>",
  "<h2>How did the picture end up in jail? It was framed!</h2>",
  "<h2>I got a joke about sausage, it's the <i>wurst</i></h2>",
  "<h2>I have joke about paper, it's <i>terrible</i></h2>",
  "<h2>Cactus puns are simply succulent.</h2>",
  "<h2>What do you call a tall pile of cats?......A <i>meowntain</i></h2>",
  "<h2>Why couldn't the bicycle stand up?....because it was too tired</h2>",
  "<h2>What concert costs 45 cents? 50 cent ft. <i>Nickleback</i></h2>",
  "<h2>What did the buffalo say when his son left? Bison!</h2>",
  "<h2>What do you call a pig that knows karate?  A porkchop!</h2>",
  "<h2>what does a vegetarian zombie eat?  GRAINNSS</h2>",
  "<h2>did you hear the one about the vacuum?  it sucks.</h2>",
  "<h2>I made a pun about wind, but it blows</h2>",
  "<h2>How do snails get their shells so shiny? _snail polish_</h2>",
  "<h2>Why do the French eat snails? Because they don't like fast food</h2>",
];

const thing = () => {
  const data = jokes[Math.floor(Math.random() * jokes.length)];
  document.getElementById("jokerville").innerHTML = data;
};

thing();
swapImage();

// Work mode: clicking anti-social emits an event and switches the page to a
// three column portfolio layout (case studies | homepage | presentations).
// The URL fragment #stands-on-business opens work mode directly.
const workHash = "#stands-on-business";
const antiSocial = document.getElementById("anti-social");

const setWorkMode = (on) => {
  document.body.classList.toggle("work-mode", on);
  if (antiSocial) antiSocial.setAttribute("aria-pressed", String(on));
  document.dispatchEvent(new CustomEvent("workmode", { detail: { on } }));
};

if (antiSocial) {
  antiSocial.addEventListener("click", (event) => {
    // Modified clicks still follow the Mastodon link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const on = !document.body.classList.contains("work-mode");
    setWorkMode(on);
    history.replaceState(null, "", on ? workHash : window.location.pathname + window.location.search);
    if (typeof dataLayer !== "undefined") {
      dataLayer.push({ event: "work-mode", state: on ? "on" : "off" });
    }
    if (typeof gtag === "function") {
      gtag("event", "work_mode", { state: on ? "on" : "off" });
    }
  });
}

setWorkMode(window.location.hash === workHash);
window.addEventListener("hashchange", () => {
  setWorkMode(window.location.hash === workHash);
});