const EventEmitter = require("node:events");

class Button extends EventEmitter {
    addEventListener(eventName, listener) {
        this.on(eventName, listener);
    }

    removeEventListener(eventName, listener) {
        this.off(eventName, listener);
    }

    dispatchEvent(event) {
        if (!event || typeof event.type !== "string" || event.type.length === 0) {
            throw new TypeError("An event with a non-empty type is required.");
        }

        return this.emit(event.type, { ...event, target: this });
    }

    mouseover() {
        this.dispatchEvent({ type: "mouseover" });
    }
}

const button = new Button();
button.addEventListener("mouseover", (event) => {
    console.log(`Mouse is over the button (${event.type}).`);
});
button.mouseover();
