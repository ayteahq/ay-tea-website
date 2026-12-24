(() => {
  const NS = "http://www.w3.org/2000/svg";
  let nr = 0;
  const teil = `
    <rect x="-1" y="-1" width="52" height="52" fill="var(--k-grund)"/>
    <circle cx="50" cy="50" r="43" fill="none" stroke="var(--k-ring)" stroke-width="5"/>
    <ellipse cx="50" cy="25" rx="5.5" ry="13" fill="var(--k-blatt)" transform="rotate(-45 50 50)"/>
    <ellipse cx="50" cy="26" rx="5.5" ry="12" fill="var(--k-ring)"/>
    <ellipse cx="50" cy="26" rx="5.5" ry="12" fill="var(--k-ring)" transform="rotate(-90 50 50)"/>
    <circle cx="50" cy="50" r="9" fill="var(--k-mitte)"/>
    <circle cx="50" cy="50" r="3.5" fill="var(--k-grund)"/>
    <circle r="13" fill="var(--k-mitte)"/>
    <circle r="6" fill="var(--k-blatt)"/>`;
  window.kachel = drehung => {
    const id = `ausschnitt${nr++}`;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("kachel");
    svg.innerHTML = `<clipPath id="${id}"><rect x="-.3" y="-.3" width="50.6" height="50.6"/></clipPath>` + [0, 1, 2, 3].map(i =>
      `<g transform="rotate(${i * 90} 50 50)"><g class="viertel" style="--d:${drehung[i]}"><g clip-path="url(#${id})">${teil}</g></g></g>`).join("");
    return svg;
  };
})();
