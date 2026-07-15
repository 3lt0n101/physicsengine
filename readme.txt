# Kinematic Simulation Engine (Python Version)

A lightweight, terminal-driven physics simulation engine built in Python. This project demonstrates core systems engineering, mathematical modeling, and command-line automation without relying on external heavy dependencies.

## 🛠️ Features
- **Euler-Cromer Numerical Integration:** Uses a lockstep integration algorithm where velocity is updated before position to model constant acceleration.
- **State Serialization:** Automatically outputs simulation states ($t$, $pos$, $vel$) to clean, tabular data files (CSV/TXT) for external plotting or analysis.
- **Robust Input Validation:** Standardized error handling for numerical inputs (time steps, duration, and acceleration constraints).

## 🧮 Computational Model
The engine updates physical states at each discrete time step ($dt$) using the following integration structure:

$$v_{t + dt} = v_t + a \cdot dt$$
$$x_{t + dt} = x_t + v_{t + dt} \cdot dt$$

## 🖥️ Usage
Run the engine directly from your Linux terminal:

```bash
python3 engine.py
