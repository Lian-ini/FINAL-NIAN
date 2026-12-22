"use client";

import { Button } from "./button";
import { Modal } from "./overlay";

export type Credential = { email: string; password: string };

/** Belum ada layanan email: kata sandi sementara ditampilkan sekali untuk diteruskan manual. */
export function CredentialModal({ value, onClose }: { value: Credential | null; onClose: () => void }) {
  return (
    <Modal open={!!value} onClose={onClose} title="Kata sandi sementara" description="Salin dan kirim sendiri ke pemilik akun. Kata sandi ini hanya ditampilkan sekali." footer={<Button onClick={onClose}>Sudah disalin</Button>}>
      {value && (
        <dl className="grid gap-2 rounded-2xl bg-tint p-4 text-sm">
          <div><dt className="text-mute">Email</dt><dd className="select-all font-semibold text-deep">{value.email}</dd></div>
          <div><dt className="text-mute">Kata sandi</dt><dd className="num select-all font-semibold text-deep">{value.password}</dd></div>
        </dl>
      )}
    </Modal>
  );
}
