function initializeSimulation() {
  // Get the agreed HTML elements
  const elements = {
    counter: document.getElementById("counter-value"),
    p1Local: document.getElementById("p1-local"),
    p2Local: document.getElementById("p2-local"),
    p1Status: document.getElementById("p1-status"),
    p2Status: document.getElementById("p2-status"),
    lock: document.getElementById("lock-status"),
    description: document.getElementById("step-description"),
    mode: document.getElementById("mode-select"),
    next: document.getElementById("next-button"),
    reset: document.getElementById("reset-button")
  };

  // Check that all required elements exist
  const missing = Object.entries(elements)
    .filter(([, element]) => element === null)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error("Missing HTML elements:", missing);
    return;
  }

  // Simulation state
  let counter;
  let localP1;
  let localP2;
  let lockOwner;
  let p1Status;
  let p2Status;
  let currentStep;
  let description;

  // Without Mutex: a specific execution order showing a lost update
  const withoutMutexSteps = [
    {
      text: "P1 reads the shared counter and stores 0 locally.",
      run() {
        localP1 = counter;
        p1Status = "Reading";
      }
    },
    {
      text: "P2 reads the counter before P1 writes, so it also stores 0.",
      run() {
        localP2 = counter;
        p1Status = "Paused";
        p2Status = "Reading";
      }
    },
    {
      text: "P1 increments its local value to 1. The shared counter is unchanged.",
      run() {
        localP1 += 1;
        p1Status = "Incrementing local value";
        p2Status = "Paused";
      }
    },
    {
      text: "P2 also increments its local value to 1.",
      run() {
        localP2 += 1;
        p1Status = "Paused";
        p2Status = "Incrementing local value";
      }
    },
    {
      text: "P1 writes its local value to the shared counter, making it 1.",
      run() {
        counter = localP1;
        p1Status = "Finished";
        p2Status = "Paused";
      }
    },
    {
      text: "P2 also writes 1. Both processes have finished, but the result is 1 instead of 2: one update was lost.",
      run() {
        counter = localP2;
        p2Status = "Finished";
      }
    }
  ];

  // With Mutex: the lock protects reading, incrementing, and writing
  const withMutexSteps = [
    {
      text: "P1 acquires the lock and enters the critical section.",
      run() {
        lockOwner = "P1";
        p1Status = "Inside critical section";
      }
    },
    {
      text: "P2 attempts to acquire the lock, but P1 holds it, so P2 waits.",
      run() {
        p2Status = "Waiting for lock";
      }
    },
    {
      text: "P1 reads the shared counter and stores 0 locally.",
      run() {
        localP1 = counter;
        p1Status = "Reading inside critical section";
      }
    },
    {
      text: "P1 increments its local value to 1.",
      run() {
        localP1 += 1;
        p1Status = "Incrementing inside critical section";
      }
    },
    {
      text: "P1 writes 1 to the shared counter.",
      run() {
        counter = localP1;
        p1Status = "Writing inside critical section";
      }
    },
    {
      text: "P1 releases the lock after completing the critical section.",
      run() {
        lockOwner = null;
        p1Status = "Finished";
        p2Status = "Ready to acquire lock";
      }
    },
    {
      text: "P2 acquires the lock and enters the critical section.",
      run() {
        lockOwner = "P2";
        p2Status = "Inside critical section";
      }
    },
    {
      text: "P2 reads the updated counter value: 1.",
      run() {
        localP2 = counter;
        p2Status = "Reading inside critical section";
      }
    },
    {
      text: "P2 increments its local value from 1 to 2.",
      run() {
        localP2 += 1;
        p2Status = "Incrementing inside critical section";
      }
    },
    {
      text: "P2 writes 2 to the shared counter.",
      run() {
        counter = localP2;
        p2Status = "Writing inside critical section";
      }
    },
    {
      text: "P2 releases the lock. Both processes have finished with the correct result: 2.",
      run() {
        lockOwner = null;
        p2Status = "Finished";
      }
    }
  ];

  // Check the selected mode
  function isMutexEnabled() {
    return elements.mode.value === "with-mutex";
  }

  // Get the steps for the selected scenario
  function getSteps() {
    return isMutexEnabled()
      ? withMutexSteps
      : withoutMutexSteps;
  }

  // Display the current state on the page
  function render() {
    elements.counter.textContent = counter;
    elements.p1Local.textContent = localP1 ?? "—";
    elements.p2Local.textContent = localP2 ?? "—";

    elements.p1Status.textContent = p1Status;
    elements.p2Status.textContent = p2Status;

    elements.lock.textContent = isMutexEnabled()
      ? (lockOwner === null ? "Available" : `Held by ${lockOwner}`)
      : "Not used";

    elements.description.textContent = description;

    // Disable the button when the scenario ends
    elements.next.disabled = currentStep >= getSteps().length;
  }

  // Execute one simulation step
  function nextStep() {
    const steps = getSteps();

    if (currentStep >= steps.length) {
      return;
    }

    const step = steps[currentStep];

    step.run();
    description = step.text;
    currentStep += 1;

    render();
  }

  // Reset all simulation data
  function resetSimulation() {
    counter = 0;
    localP1 = null;
    localP2 = null;
    lockOwner = null;
    p1Status = "Ready";
    p2Status = "Ready";
    currentStep = 0;

    description = isMutexEnabled()
      ? "Click Next Step to see how a Mutex protects the shared counter."
      : "Click Next Step to see an execution order that causes a race condition.";

    render();
  }

  // Connect buttons and mode selection to their handlers
  elements.next.addEventListener("click", nextStep);
  elements.reset.addEventListener("click", resetSimulation);
  elements.mode.addEventListener("change", resetSimulation);

  // Initialize the display
  resetSimulation();
}

// Start after the HTML elements are ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeSimulation);
} else {
  initializeSimulation();
}