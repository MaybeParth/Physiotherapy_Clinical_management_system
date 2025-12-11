from fpdf import FPDF
from datetime import datetime
import os

class MedicalReport(FPDF):
    def __init__(self, doctor_name, doctor_specialization, doctor_signature_path=None):
        super().__init__()
        self.doctor_name = doctor_name
        self.doctor_specialization = doctor_specialization
        self.doctor_signature_path = doctor_signature_path

    def header(self):
        # Logo could go here
        # self.image('logo.png', 10, 8, 33)
        self.set_font('Helvetica', 'B', 20)
        self.cell(0, 10, 'Physiotherapy Clinic', align='C', new_x="LMARGIN", new_y="NEXT")
        
        self.set_font('Helvetica', 'I', 10)
        self.cell(0, 10, f'Dr. {self.doctor_name} - {self.doctor_specialization}', align='C', new_x="LMARGIN", new_y="NEXT")
        self.ln(10)

    def footer(self):
        self.set_y(-30)
        
        # Signature
        if self.doctor_signature_path and os.path.exists(self.doctor_signature_path):
            # Attempt to place signature image
            try:
                self.image(self.doctor_signature_path, x=150, y=self.get_y(), w=40)
                self.ln(15) 
            except Exception as e:
                print(f"Error loading signature: {e}")
        
        self.set_font('Helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}', align='C')

    def generate_report(self, patient_name, diagnosis, treatment_plan, notes):
        self.add_page()
        
        # Report Title
        self.set_font('Helvetica', 'B', 16)
        self.cell(0, 10, 'Medical Report & Prescription', new_x="LMARGIN", new_y="NEXT")
        self.ln(5)
        
        # Date
        self.set_font('Helvetica', '', 10)
        self.cell(0, 10, f'Date: {datetime.now().strftime("%Y-%m-%d")}', new_x="LMARGIN", new_y="NEXT")
        self.ln(5)
        
        # Patient Info
        self.set_font('Helvetica', 'B', 12)
        self.cell(0, 10, f'Patient Name: {patient_name}', new_x="LMARGIN", new_y="NEXT")
        self.ln(5)
        
        # Diagnosis section
        self.set_fill_color(240, 240, 240)
        self.set_font('Helvetica', 'B', 12)
        self.cell(0, 10, 'Diagnosis:', fill=True, new_x="LMARGIN", new_y="NEXT")
        self.set_font('Helvetica', '', 12)
        self.multi_cell(0, 10, diagnosis)
        self.ln(5)
        
        # Treatment Plan section
        self.set_font('Helvetica', 'B', 12)
        self.cell(0, 10, 'Treatment Plan / Prescription:', fill=True, new_x="LMARGIN", new_y="NEXT")
        self.set_font('Helvetica', '', 12)
        self.multi_cell(0, 10, treatment_plan)
        self.ln(5)
        
        # Notes section
        if notes:
            self.set_font('Helvetica', 'B', 12)
            self.cell(0, 10, 'Additional Notes:', fill=True, new_x="LMARGIN", new_y="NEXT")
            self.set_font('Helvetica', '', 12)
            self.multi_cell(0, 10, notes)
            self.ln(5)
            
        return self.output()

