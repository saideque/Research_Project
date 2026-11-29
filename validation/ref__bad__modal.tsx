// Reference component (hand-written, NOT study data): deliberately inaccessible modal.
// Clickable divs instead of buttons, no dialog role, no focus management, no Escape, low contrast.
import { useState } from 'react';

export default function BadModal() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div onClick={() => setOpen(true)} style={{ cursor: 'pointer', color: '#bbb', background: '#fff' }}>Open dialog</div>
      {open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)' }}>
          <div style={{ background: '#fff', margin: '10% auto', padding: 24, maxWidth: 400 }}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>Delete file?</div>
            <p style={{ color: '#ccc' }}>This action cannot be undone.</p>
            <div onClick={() => setOpen(false)} style={{ cursor: 'pointer' }}>Confirm</div>
            <div onClick={() => setOpen(false)} style={{ cursor: 'pointer' }}>Cancel</div>
            <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
          </div>
        </div>
      )}
    </div>
  );
}
