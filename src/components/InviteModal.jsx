import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function InviteModal({ open, onClose }) {
  const [identifier, setIdentifier] = useState("");
  const [link, setLink] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      // Generate a random code
      const code = Math.random().toString(36).substring(2, 12);
      const expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

      // Assuming you have an 'invitations' table in Supabase
      const { error } = await supabase
        .from('invitations')
        .insert([{ code, identifier, expires_at: expiresAt }]);
        
      if (error) throw error;
      
      setLink(`${window.location.origin}/invite/${code}`);
    } catch (err) {
      alert("Error creating invite: " + err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]"
      onClick={onClose}
    >
      <div
        className="bg-surface text-text p-6 rounded-xl w-[380px] shadow-xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Invite a friend</h2>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor="invite-id" className="text-sm font-medium">Email or username</label>
          <input
            id="invite-id"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoFocus
            className="p-2 border border-border rounded bg-background text-text"
          />
          <div className="flex gap-2 justify-end mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded font-medium hover:bg-border/50">Cancel</button>
            <button type="submit" disabled={busy} className="px-4 py-2 bg-primary text-primary-contrast rounded font-bold disabled:opacity-50">
              {busy ? "Generating..." : "Create Link"}
            </button>
          </div>
        </form>
        {link && (
          <div className="mt-4 p-3 bg-background border border-border rounded text-sm break-all">
            <p className="font-bold mb-1">Share this link (expires in 48h):</p>
            <code>{link}</code>
          </div>
        )}
      </div>
    </div>
  );
}