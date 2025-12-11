from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# TestRecord Schemas
class TestRecordBase(BaseModel):
    test_type: str
    body_part: Optional[str] = None
    value: Optional[int] = None
    details: str

class TestRecordCreate(TestRecordBase):
    pass

class TestRecord(TestRecordBase):
    id: int
    patient_id: int
    date: datetime

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Doctor Schemas
class DoctorBase(BaseModel):
    username: str
    full_name: Optional[str] = None
    specialization: Optional[str] = None

class DoctorCreate(DoctorBase):
    password: str

class Doctor(DoctorBase):
    id: int
    degree_file_path: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True

# Appointment Schemas
class AppointmentBase(BaseModel):
    patient_id: Optional[int] = None
    start_time: datetime
    end_time: datetime
    notes: Optional[str] = None
    status: Optional[str] = "Scheduled"

class AppointmentCreate(AppointmentBase):
    pass

class Appointment(AppointmentBase):
    id: int
    doctor_id: int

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
