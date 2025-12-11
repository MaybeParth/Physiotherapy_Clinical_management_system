from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# TestRecord Schemas
class TestRecordBase(BaseModel):
    test_type: str
    details: str

class TestRecordCreate(TestRecordBase):
    pass

class TestRecord(TestRecordBase):
    id: int
    patient_id: int
    date: datetime

    class Config:
        from_attributes = True

# Patient Schemas
class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    contact: str
    medical_history: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    id: int
    created_at: datetime
    test_records: List[TestRecord] = []

    class Config:
        from_attributes = True
