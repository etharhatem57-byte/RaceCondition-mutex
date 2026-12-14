# 🔄 Race Condition & Mutex Simulation

An interactive web simulation built with **HTML**, **CSS**, and **JavaScript** to demonstrate **Race Conditions** and **Mutex** mutual exclusion in Operating Systems using two processes (`P1` and `P2`) updating a shared counter starting at `0`.

---

## ⚙️ How It Works

* **🔓 Without Mutex:** Both processes read `0` before either writes back, increment locally to `1`, and write `1`—resulting in `1` instead of `2` due to a **lost update**.
* **🔒 With Mutex:** `P1` acquires the lock to enter the critical section while `P2` waits, updates the counter to `1`, and releases the lock before `P2` acquires it and updates the counter to `2`.
* **🎛️ Interactive Controls:** Switch between `Without Mutex` and `With Mutex`, step through execution using `Next Step`, and reset the state anytime with `Reset`.

---

## 📂 Project Structure

```text
├── index.html   # Simulation layout and UI elements
├── style.css    # Clean card-based styling and status badges
└── script.js    # Step-by-step simulation logic and DOM updates
