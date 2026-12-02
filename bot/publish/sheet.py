"""The "AAZHI Approvals" Google Sheet, through a Google Cloud service account (free).

Secret GOOGLE_SERVICE_ACCOUNT_JSON = the whole JSON key file of the service account.
The sheet must be shared (Editor) with that service account's e-mail address.

Columns: A Video | B Title | C Watch link | D Status | E Your notes | F Post to Instagram | G Run note | H Checked by
"""
import json, os
import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

API = "https://sheets.googleapis.com/v4/spreadsheets"
COLS = ["Video", "Title", "Watch link", "Status", "Your notes", "Post to Instagram", "Run note", "Checked by"]


class Sheet:
    def __init__(self, sheet_id, tab):
        info = json.loads(os.environ["GOOGLE_SERVICE_ACCOUNT_JSON"])
        self.cred = service_account.Credentials.from_service_account_info(
            info, scopes=["https://www.googleapis.com/auth/spreadsheets"])
        self.id, self.tab = sheet_id, tab

    def _h(self):
        if not self.cred.valid:
            self.cred.refresh(Request())
        return {"Authorization": f"Bearer {self.cred.token}"}

    def rows(self):
        """All rows as dicts, with their 1-based sheet row number in '_row'."""
        r = requests.get(f"{API}/{self.id}/values/'{self.tab}'!A1:H1000", headers=self._h(), timeout=30)
        r.raise_for_status()
        vals = r.json().get("values", [])
        if not vals:
            return []
        if len(vals[0]) < 8 or vals[0][7] != "Checked by":
            self.set_cell(1, "H", "Checked by")
        out = []
        for i, v in enumerate(vals[1:], start=2):
            v = v + [""] * (8 - len(v))
            d = dict(zip(COLS, v))
            d["_row"] = i
            out.append(d)
        return out

    def append(self, values):
        r = requests.post(f"{API}/{self.id}/values/'{self.tab}'!A1:H1:append",
                          params={"valueInputOption": "USER_ENTERED", "insertDataOption": "INSERT_ROWS"},
                          headers=self._h(), json={"values": [values]}, timeout=30)
        r.raise_for_status()

    def set_cell(self, row, col, value):
        r = requests.put(f"{API}/{self.id}/values/'{self.tab}'!{col}{row}", params={"valueInputOption": "USER_ENTERED"},
                         headers=self._h(), json={"values": [[value]]}, timeout=30)
        r.raise_for_status()
