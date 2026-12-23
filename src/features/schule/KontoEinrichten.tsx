"use client";

import Start from "./Start";

/** Erste Anmeldung eines neuen Kontos: bisherige Flugstunden eintragen oder importieren. */
export default class KontoEinrichten extends Start {
  constructor(props: object) {
    super(props);
    this.state = { ...this.state, screen: "neu" };
  }

  renderVals() {
    return { ...super.renderVals(), logout: () => window.location.assign("/app") };
  }
}
