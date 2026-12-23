"""Cloud backup of the app's data."""

import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..config import MAX_DATA_BYTES
from ..db import get_db
from ..models import User, UserData
from ..schemas import DataIn, DataOut
from ..security import current_user

router = APIRouter(prefix="/api/data", tags=["backup"])


@router.get("", response_model=DataOut)
def get_data(user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(UserData, user.id)
    if row is None:
        return DataOut(data=None, version=0, updated_at=None)
    return DataOut(data=row.data, version=row.version, updated_at=row.updated_at)


@router.put("", response_model=DataOut)
def put_data(body: DataIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    data = body.data
    # Never keep anyone's AI key on the server.
    if isinstance(data.get("profile"), dict):
        data["profile"].pop("aiKey", None)
    if len(json.dumps(data)) > MAX_DATA_BYTES:
        raise HTTPException(413, "Backup is too large.")

    row = db.get(UserData, user.id)
    current = row.version if row else 0
    if body.base_version != current:
        # Another device saved in between. Let the app decide what to keep.
        raise HTTPException(status.HTTP_409_CONFLICT, {"message": "Newer data exists in the cloud.", "version": current})

    if row is None:
        row = UserData(user_id=user.id, data=data, version=1)
        db.add(row)
    else:
        row.data = data
        row.version = current + 1
    db.commit()
    db.refresh(row)
    return DataOut(data=None, version=row.version, updated_at=row.updated_at)
