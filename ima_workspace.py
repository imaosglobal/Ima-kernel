"""IMA per-user computer workspace slice.

Persistent notes, tasks and file metadata per person, consent-first,
exportable and deletable. Local JSON store; no network, no secrets.
Approval-light: ordinary workspace actions need no approval; money,
legal, security and irreversible actions always escalate and are never
remembered as consent.
"""
from __future__ import annotations

import hashlib
import json
import os
import time
import uuid

ESCALATE = {"money", "legal", "security", "irreversible"}
SECRET_MARKERS = ("api_key", "password", "secret", "token=", "private_key")


class WorkspaceError(ValueError):
    pass


class ImaWorkspace:
    def __init__(self, store_path: str, user_id: str):
        if not user_id:
            raise WorkspaceError("user_id required: one computer per person")
        self.store_path = store_path
        self.user_id = user_id
        self.data = self._load()

    def _load(self) -> dict:
        if os.path.exists(self.store_path):
            with open(self.store_path, encoding="utf-8") as fh:
                data = json.load(fh)
            if data.get("user_id") != self.user_id:
                raise WorkspaceError("workspace belongs to another person")
            return data
        return {"user_id": self.user_id, "notes": [], "tasks": [],
                "files": [], "signals": [], "consent_scopes": []}

    def _save(self) -> None:
        tmp = self.store_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(self.data, fh, ensure_ascii=False, indent=1)
        os.replace(tmp, self.store_path)

    @staticmethod
    def _guard(text: str) -> None:
        low = text.lower()
        if any(m in low for m in SECRET_MARKERS):
            raise WorkspaceError("secrets never enter IMA workspace notes")

    def add_note(self, text: str, provenance: str = "user") -> dict:
        self._guard(text)
        note = {"id": uuid.uuid4().hex[:12], "text": text,
                "provenance": provenance, "ts": time.time()}
        self.data["notes"].append(note)
        self._save()
        return note

    def add_task(self, title: str, kind: str = "ordinary") -> dict:
        self._guard(title)
        task = {"id": uuid.uuid4().hex[:12], "title": title, "kind": kind,
                "status": "needs_human_approval" if kind in ESCALATE else "ready",
                "ts": time.time()}
        self.data["tasks"].append(task)
        self._save()
        return task

    def register_file(self, name: str, content: bytes) -> dict:
        entry = {"id": uuid.uuid4().hex[:12], "name": name,
                 "sha256": hashlib.sha256(content).hexdigest(),
                 "bytes": len(content), "ts": time.time()}
        self.data["files"].append(entry)
        self._save()
        return entry

    def record_signal(self, domain: str, observation: str,
                      source: str, consent: bool) -> dict:
        """Advantage-engine learning signal: consent + provenance or reject."""
        if not consent:
            raise WorkspaceError("no learning without consent")
        if not source:
            raise WorkspaceError("no learning without provenance")
        self._guard(observation)
        sig = {"id": uuid.uuid4().hex[:12], "domain": domain,
               "observation": observation, "source": source,
               "consent": True, "ts": time.time()}
        self.data["signals"].append(sig)
        self._save()
        return sig

    def remember_consent(self, scope: str) -> None:
        if scope in ESCALATE:
            raise WorkspaceError("escalation scopes are never remembered")
        if scope not in self.data["consent_scopes"]:
            self.data["consent_scopes"].append(scope)
            self._save()

    def home(self) -> dict:
        return {"user_id": self.user_id,
                "notes": len(self.data["notes"]),
                "tasks_ready": sum(1 for t in self.data["tasks"]
                                   if t["status"] == "ready"),
                "tasks_waiting_approval": sum(
                    1 for t in self.data["tasks"]
                    if t["status"] == "needs_human_approval"),
                "files": len(self.data["files"]),
                "signals": len(self.data["signals"]),
                "center": "IMA", "owns_ima": False}

    def export(self) -> dict:
        payload = json.dumps(self.data, ensure_ascii=False, sort_keys=True)
        return {"data": self.data,
                "sha256": hashlib.sha256(payload.encode()).hexdigest()}

    def delete_all(self) -> None:
        self.data = {"user_id": self.user_id, "notes": [], "tasks": [],
                     "files": [], "signals": [], "consent_scopes": []}
        self._save()
