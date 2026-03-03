/**
 * Advanced Campus Event Engine
 * Author: Raj Odedra
 *
 * Demonstrates:
 * - Async/Await
 * - Custom Error Classes
 * - EventEmitter (event-driven architecture)
 * - Private class fields
 * - Data validation
 * - Immutability patterns
 * - Dependency injection
 */

import { EventEmitter } from 'events';

/* -------------------- Custom Errors -------------------- */

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

class CapacityError extends Error {
  constructor(message) {
    super(message);
    this.name = "CapacityError";
  }
}

/* -------------------- Utility Layer -------------------- */

const emailValidator = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) {
    throw new ValidationError("Invalid email format.");
  }
  return true;
};

/* -------------------- Student Model -------------------- */

class Student {
  #name;
  #email;
  #year;

  constructor({ name, email, year }) {
    emailValidator(email);

    this.#name = name;
    this.#email = email;
    this.#year = year;

    Object.freeze(this); // Immutable student object
  }

  get profile() {
    return {
      name: this.#name,
      email: this.#email,
      year: this.#year
    };
  }
}

/* -------------------- Event Engine -------------------- */

class EventEngine extends EventEmitter {
  #capacity;
  #registrations = new Map();

  constructor({ eventName, capacity }) {
    super();
    this.eventName = eventName;
    this.#capacity = capacity;
  }

  async register(student) {
    return new Promise((resolve, reject) => {
      setImmediate(() => {
        try {
          const { email } = student.profile;

          if (this.#registrations.has(email)) {
            throw new ValidationError("Duplicate registration detected.");
          }

          if (this.#registrations.size >= this.#capacity) {
            throw new CapacityError("Event capacity reached.");
          }

          this.#registrations.set(email, student.profile);
          this.emit("studentRegistered", student.profile);

          resolve({
            success: true,
            total: this.#registrations.size
          });

        } catch (err) {
          this.emit("registrationFailed", err.message);
          reject(err);
        }
      });
    });
  }

  async getSummary() {
    return {
      event: this.eventName,
      totalRegistered: this.#registrations.size,
      remainingSeats: this.#capacity - this.#registrations.size
    };
  }
}

/* -------------------- Example Usage -------------------- */

(async () => {
  const engine = new EventEngine({
    eventName: "AI Leadership Bootcamp",
    capacity: 2
  });

  // Event Listeners
  engine.on("studentRegistered", (data) => {
    console.log(" Registration Success:", data.email);
  });

  engine.on("registrationFailed", (reason) => {
    console.log(" Registration Failed:", reason);
  });

  const s1 = new Student({ name: "Arjun", email: "arjun@gmail.com", year: 1 });
  const s2 = new Student({ name: "Meera", email: "meera@gmail.com", year: 2 });
  const s3 = new Student({ name: "Arjun2", email: "arjun@gmail.com", year: 1 });

  try {
    await engine.register(s1);
    await engine.register(s2);
    await engine.register(s3); // Duplicate test
  } catch (err) {}

  console.log(await engine.getSummary());
})();
