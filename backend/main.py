from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional
import shutil
import os
import datetime

import models, schemas, database, auth

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Physiotherapy CMS")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads directory to serve files
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = auth.jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username)
    except auth.JWTError:
        raise credentials_exception
        
    user = db.query(models.Doctor).filter(models.Doctor.username == token_data.username).first()
    if user is None:
        raise credentials_exception
    return user

# Auth Routes
@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.Doctor).filter(models.Doctor.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = auth.timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/register", response_model=schemas.Doctor)
def register_doctor(doctor: schemas.DoctorCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.Doctor).filter(models.Doctor.username == doctor.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = auth.get_password_hash(doctor.password)
    db_doctor = models.Doctor(
        username=doctor.username, 
        hashed_password=hashed_password,
        full_name=doctor.full_name,
        specialization=doctor.specialization
    )
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

@app.get("/doctors/me", response_model=schemas.Doctor)
async def read_users_me(current_user: models.Doctor = Depends(get_current_user)):
    return current_user

@app.post("/doctors/upload-degree")
async def upload_degree(
    file: UploadFile = File(...), 
    current_user: models.Doctor = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_location = f"uploads/{current_user.username}_{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    
    current_user.degree_file_path = file_location
    db.commit()
    return {"info": f"file '{file.filename}' saved at '{file_location}'"}

@app.put("/doctors/me", response_model=schemas.Doctor)
async def update_profile(
    full_name: str = Form(None),
    specialization: str = Form(None),
    current_user: models.Doctor = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if full_name:
        current_user.full_name = full_name
    if specialization:
        current_user.specialization = specialization
    db.commit()
    return current_user


# Protected Patient Routes
@app.post("/patients/", response_model=schemas.Patient)
def create_patient(
    patient: schemas.PatientCreate, 
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    db_patient = models.Patient(**patient.dict())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@app.get("/patients/", response_model=List[schemas.Patient])
def read_patients(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    patients = db.query(models.Patient).offset(skip).limit(limit).all()
    return patients

@app.get("/patients/{patient_id}", response_model=schemas.Patient)
def read_patient(
    patient_id: int, 
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@app.post("/patients/{patient_id}/tests/", response_model=schemas.TestRecord)
def create_test_record(
    patient_id: int, 
    test: schemas.TestRecordCreate, 
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    db_patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if db_patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    db_test = models.TestRecord(**test.dict(), patient_id=patient_id)
    db.add(db_test)
    db.commit()
    db.refresh(db_test)
    return db_test

@app.get("/dashboard-stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    total_patients = db.query(models.Patient).count()
    
    # Get today's range
    today_start = datetime.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + datetime.timedelta(days=1)
    
    todays_appointments = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == current_user.id,
        models.Appointment.start_time >= today_start,
        models.Appointment.start_time < today_end
    ).order_by(models.Appointment.start_time.asc()).all()

    return {
        "total_patients": total_patients,
        "active_appointments": db.query(models.Appointment).filter(models.Appointment.doctor_id == current_user.id).count(), 
        "completed_tests": db.query(models.TestRecord).count(),
        "doctor_name": current_user.full_name or current_user.username,
        "todays_appointments": todays_appointments
    }

# Appointment Routes
@app.post("/appointments/", response_model=schemas.Appointment)
def create_appointment(
    appointment: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    db_appointment = models.Appointment(**appointment.dict(), doctor_id=current_user.id)
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

@app.get("/appointments/", response_model=List[schemas.Appointment])
def read_appointments(
    start: Optional[datetime.datetime] = None,
    end: Optional[datetime.datetime] = None,
    db: Session = Depends(get_db),
    current_user: models.Doctor = Depends(get_current_user)
):
    query = db.query(models.Appointment).filter(models.Appointment.doctor_id == current_user.id)
    if start:
        query = query.filter(models.Appointment.start_time >= start)
    if end:
        query = query.filter(models.Appointment.end_time <= end)
    return query.all()

    db.delete(appointment)
    db.commit()
    return {"ok": True}

@app.post("/doctors/upload-signature")
async def upload_signature(
    file: UploadFile = File(...), 
    current_user: models.Doctor = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_location = f"uploads/{current_user.username}_signature_{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    
    current_user.signature_file_path = file_location
    db.commit()
    return {"info": f"Signature '{file.filename}' saved."}

from fastapi.responses import FileResponse
from reports import MedicalReport

class ReportRequest(schemas.BaseModel):
    patient_id: int
    diagnosis: str
    treatment_plan: str
    notes: Optional[str] = None

@app.post("/reports/generate")
async def generate_report(
    report_req: ReportRequest,
    current_user: models.Doctor = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(models.Patient.id == report_req.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    pdf = MedicalReport(
        doctor_name=current_user.full_name or current_user.username,
        doctor_specialization=current_user.specialization or "Physiotherapist",
        doctor_signature_path=current_user.signature_file_path
    )
    
    pdf_content = pdf.generate_report(
        patient_name=patient.name, 
        diagnosis=report_req.diagnosis, 
        treatment_plan=report_req.treatment_plan, 
        notes=report_req.notes
    )
    
    # Save PDF temporarily
    report_filename = f"uploads/Report_{patient.name}_{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
    with open(report_filename, "wb") as f:
        f.write(pdf_content)
        
    return FileResponse(report_filename, media_type='application/pdf', filename=f"Report_{patient.name}.pdf")

import ai_service

class SoapRequest(schemas.BaseModel):
    raw_notes: str

@app.post("/ai/soap")
async def ai_generate_soap(
    req: SoapRequest,
    current_user: models.Doctor = Depends(get_current_user)
):
    soap_notes = ai_service.generate_soap_notes(req.raw_notes)
    return {"soap_notes": soap_notes}

class TrendRequest(schemas.BaseModel):
    progress_data: str

@app.post("/ai/trend")
async def ai_analyze_trend(
    req: TrendRequest,
    current_user: models.Doctor = Depends(get_current_user)
):
    insight = ai_service.analyze_trend(req.progress_data)
    return {"insight": insight}
