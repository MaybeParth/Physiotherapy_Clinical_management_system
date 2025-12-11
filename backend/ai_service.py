import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.0-flash-lite')

def generate_soap_notes(raw_notes: str):
    if not GEMINI_API_KEY:
        return "Error: Gemini API Key not configured."
    
    prompt = f"""
    You are a physiotherapy assistant. Convert the following raw clinical notes into a structured SOAP format (Subjective, Objective, Assessment, Plan).
    Use bullet points for clarity.
    
    Raw Notes:
    "{raw_notes}"
    
    Output Format:
    **Subjective**:
    ...
    **Objective**:
    ...
    **Assessment**:
    ...
    **Plan**:
    ...
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Error generating SOAP notes: {str(e)}"

def analyze_trend(progress_data: str):
    if not GEMINI_API_KEY:
        return "Error: Gemini API Key not configured."

    prompt = f"""
    Analyze the following patient recovery data and provide a brief, 1-sentence insight on their recovery speed compared to typical recovery for such conditions. Keep it encouraging but realistic.
    
    Data:
    {progress_data}
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Error analyzing trend: {str(e)}"
