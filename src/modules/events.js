// This module manages the detection log shown in the UI.
export function createEventLog(listElement) {
  const entries = [];

  function render() {
    listElement.innerHTML = '';

    if (entries.length === 0) {
      listElement.innerHTML = '<li class="event-log__empty">No detections yet. Enable the microphone and make some noise.</li>';
      return;
    }

    entries.forEach((entry) => {
      const item = document.createElement('li');
      item.className = 'event-log__entry';
      item.innerHTML = `
        <div class="event-log__title">
          <strong>${entry.label}</strong>
          <time datetime="${entry.isoTime}">${entry.displayTime}</time>
        </div>
        <span>Signal strength reached ${entry.signalPercent}%.</span>
      `;
      listElement.appendChild(item);
    });
  }

  function add(label, signalPercent) {
    const timestamp = new Date();
    entries.unshift({
      label,
      signalPercent,
      isoTime: timestamp.toISOString(),
      displayTime: timestamp.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });

    entries.splice(12);
    render();
  }

  function clear() {
    entries.length = 0;
    render();
  }

  render();

  return { add, clear };
}
