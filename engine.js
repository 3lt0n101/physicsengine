// Kinematic Engine v4 (JS port) — same lockstep integration as engine.py's Model class.
// No file export step: run_simulation() returns the history array directly for canvas use.

class Model {
  /**
   * @param {number} acceleration - constant acceleration, m/s^2
   * @param {number} total_time   - total simulated time, s
   * @param {number} dt           - time step, s
   */
  constructor(acceleration, total_time, dt = 1) {
    if (!(total_time > 0)) throw new Error("total_time must be > 0");
    if (!(dt > 0)) throw new Error("dt must be > 0");

    this.acceleration = acceleration;
    this.total_time = total_time;
    this.dt = dt;

    this.history = []; // [ {t, pos, vel}, ... ]
  }

  static round2(n) {
    return Math.round(n * 100) / 100;
  }

  /** Runs the kinematic engine, updating state in lockstep. Returns this.history. */
  run_simulation() {
    let position = 0;
    let velocity = 0;
    let t = 0;

    this.history = [];
    this.history.push({ t: Model.round2(t), pos: Model.round2(position), vel: Model.round2(velocity) });

    while (t < this.total_time) {
      t += this.dt;

      // Lockstep integration (same as Python: Euler, velocity updated before position)
      velocity += this.acceleration * this.dt;
      position += velocity * this.dt;

      this.history.push({
        t: Model.round2(t),
        pos: Model.round2(position),
        vel: Model.round2(velocity)
      });
    }

    console.log(`Simulation complete. Generated ${this.history.length} states.`);
    return this.history;
  }

  /** Same shape as the Python export: array of [t, pos, vel] triples, in memory instead of a file. */
  to_sim_data() {
    return this.history.map(s => [s.t, s.pos, s.vel]);
  }
}
