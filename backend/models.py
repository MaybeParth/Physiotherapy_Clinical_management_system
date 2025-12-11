from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    gender = Column(String)
    contact = Column(String)
    medical_history = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    test_records = relationship("TestRecord", back_populates="patient")
    appointments = relationship("Appointment", back_populates="patient")

class TestRecord(Base):
    __tablename__ = "test_records"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    test_type = Column(String)  # e.g., "ROM", "MMT", "Pain"
    body_part = Column(String, nullable=True) # e.g., "Knee", "Shoulder"
    value = Column(Integer, nullable=True) # Numeric value for graphing (e.g. 0-10, degrees)
    details = Column(Text)  # JSON or text description of results
    date = Column(DateTime, default=datetime.datetime.utcnow)

    patient = relationship("Patient", back_populates="test_records")

class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String, nullable=True)
    specialization = Column(String, nullable=True)
    degree_file_path = Column(String, nullable=True) # Path to uploaded PDF/Image
    signature_file_path = Column(String, nullable=True) # Path to uploaded Signature Image
    is_active = Column(Boolean, default=True)

    appointments = relationship("Appointment", back_populates="doctor")

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=True) # Nullable for "Block" slots or new patients
    start_time = Column(DateTime)
    end_time = Column(DateTime)
    notes = Column(String, nullable=True)
    status = Column(String, default="Scheduled") # Scheduled, Completed, Cancelled

    doctor = relationship("Doctor", back_populates="appointments")
    patient = relationship("Patient", back_populates="appointments")
