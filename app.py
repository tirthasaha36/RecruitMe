import streamlit as st
# line from tirtha

# This MUST be the first Streamlit command
st.set_page_config(
    page_title=" AI Recruitment Agent",
    page_icon="",
    layout="wide",
    initial_sidebar_state="expanded"
)

import ui
from agents import ResumeAnalysisAgent
import atexit
import os
from dotenv import load_dotenv

# Load environment variables from .env for local development
load_dotenv()

# Secure API key: .env (local) -> st.secrets (Render) -> empty fallback
GROQ_API_KEY = os.getenv("GROQ_API_KEY") or st.secrets.get("GROQ_API_KEY", "")

# Role requirements dictionary 
ROLE_REQUIREMENTS = {
    "AI/ML Engineer": [
        "Python", "PyTorch", "TensorFlow", "Machine Learning", "Deep Learning",
        "MLOps", "Scikit-Learn", "NLP", "Computer Vision", "Reinforcement Learning",
        "Hugging Face", "Data Engineering", "Feature Engineering", "AutoML"
    ],
    "Frontend Engineer": [
        "React", "Vue", "Angular", "HTML5", "CSS3", "JavaScript", "TypeScript",
        "Next.js", "Svelte", "Bootstrap", "Tailwind CSS", "GraphQL", "Redux",
        "WebAssembly", "Three.js", "Performance Optimization"
    ],
    "Backend Engineer": [
        "Python", "Java", "Node.js", "REST APIs", "Cloud services", "Kubernetes",
        "Docker", "GraphQL", "Microservices", "gRPC", "Spring Boot", "Flask", 
        "FastAPI", "SQL & NoSQL DataBases", "Redis", "RabbitMQ", "CI/CD"
    ],
    "Data Engineer": [
        "Python", "SQL", "Apache Spark", "Hadoop", "Kafka", "ETL Pipelines",
        "Airflow", "BigQuery", "Redshift", "Data Warehousing", "Snowflake",
        "Azure Data Factory", "GCP", "AWS Glue", "DBT"
    ],
    "DevOps Engineer": [
        "Kubernetes", "Docker", "Terraform", "CI/CD", "AWS", "Azure", "GCP",
        "Jenkins", "Ansible", "Prometheus", "Grafana", "Helm", "Linux Administration",
        "Networking", "Site Reliability Engineering (SRE)"
    ],
    "Full Stack Developer": [
        "JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB",
        "SQL", "HTML5", "CSS3", "RESTful APIs", "Git", "CI/CD", "Cloud Services",
        "Responsive Design", "Authentication & Authorization"
    ],
    "Product Manager": [
        "Product Strategy", "User Research", "Agile Methodologies", "Roadmapping",
        "Market Analysis", "Stakeholder Management", "Data Analysis", "User Stories",
        "Product Lifecycle", "A/B Testing", "KPI Definition", "Prioritization",
        "Competitive Analysis", "Customer Journey Mapping"
    ],
    "Data Scientist": [
        "Python", "R", "SQL", "Machine Learning", "Statistics", "Data Visualization",
        "Pandas", "NumPy", "Scikit-learn", "Jupyter", "Hypothesis Testing",
        "Experimental Design", "Feature Engineering", "Model Evaluation"
    ]
}

# Initialize session state variables
if 'resume_agent' not in st.session_state:
    st.session_state.resume_agent = None

if 'resume_analyzed' not in st.session_state:
    st.session_state.resume_analyzed = False

if 'analysis_result' not in st.session_state:
    st.session_state.analysis_result = None

if 'current_section' not in st.session_state:
    st.session_state.current_section = "Resume Analysis"


def setup_agent():
    """Set up the resume analysis agent with the backend API key"""
    if not GROQ_API_KEY or GROQ_API_KEY == "gsk_placeholder_local_dev":
        st.error("🚨 **GROQ_API_KEY not configured!**\\n\\n**For Render:** Set `GROQ_API_KEY` in Environment Variables.\\n**For Local:** Copy `.env.example` → `.env` and add your key.")
        st.stop()
        return None

    if st.session_state.resume_agent is None:
        st.session_state.resume_agent = ResumeAnalysisAgent(api_key=GROQ_API_KEY)
    else:
        st.session_state.resume_agent.api_key = GROQ_API_KEY

    return st.session_state.resume_agent


def analyze_resume(agent, resume_file, role, custom_jd):
    """Analyze the resume with the agent"""
    if not resume_file:
        st.error("Please upload a resume.")
        return None

    try:
        with st.spinner(" Analyzing resume... This may take a minute."):
            if custom_jd:
                result = agent.analyze_resume(resume_file, custom_jd=custom_jd)
            else:
                result = agent.analyze_resume(resume_file, role_requirements=ROLE_REQUIREMENTS[role])

        st.session_state.resume_analyzed = True
        st.session_state.analysis_result = result
        return result
    except Exception as e:
        error_msg = str(e)
        if "rate_limit_exceeded" in error_msg or "429" in error_msg:
            st.error(" **Rate Limit Reached**")
            st.warning("""
            **The API rate limit has been exceeded.** Please try one of these solutions:
            
            1. **Wait a few minutes** and try again (usually 3-5 minutes)
            2. **Upgrade your Groq API tier** at [Groq Console](https://console.groq.com/settings/billing)
            3. **Use a different API key** with available quota
            4. **Switch to a smaller model** (e.g., llama-3.1-8b-instant instead of llama-3.3-70b-versatile)
            
            💡 *Tip: The free tier has a limit of 100,000 tokens per day.*
            """)
        else:
            st.error(f" Error analyzing resume: {e}")
        return None


def ask_question(agent, question):
    """Ask a question about the resume"""
    try:
        with st.spinner(" Generating response..."):
            response = agent.ask_question(question)
            return response
    except Exception as e:
        return f"Error: {e}"


def generate_interview_questions(agent, question_types, difficulty, num_questions):
    """Generate interview questions based on the resume"""
    try:
        with st.spinner(" Generating personalized interview questions..."):
            questions = agent.generate_interview_questions(question_types, difficulty, num_questions)
            return questions
    except Exception as e:
        st.error(f"Error generating questions: {e}")
        return []


def improve_resume(agent, improvement_areas, target_role):
    """Generate resume improvement suggestions"""
    try:
        with st.spinner(" Analyzing and generating improvements..."):
            return agent.improve_resume(improvement_areas, target_role)
    except Exception as e:
        st.error(f"Error generating improvements: {e}")
        return {}


def get_improved_resume(agent, target_role, highlight_skills):
    """Get an improved version of the resume"""
    try:
        with st.spinner(" Creating improved resume..."):
            return agent.get_improved_resume(target_role, highlight_skills)
    except Exception as e:
        st.error(f"Error creating improved resume: {e}")
        return "Error generating improved resume."


def cleanup():
    """Clean up resources when the app exits"""
    if st.session_state.resume_agent:
        st.session_state.resume_agent.cleanup()


# Register cleanup function
atexit.register(cleanup)


def apply_modern_styling():
    """Apply modern CSS styling to the application"""
    st.markdown("""
        <style>
        /* Modern Sidebar Styling */
        [data-testid="stSidebar"] {
            background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
        }
        
        [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] {
            color: #e2e8f0;
        }
        
        /* Hide default radio button styling */
        [data-testid="stSidebar"] .stRadio > label {
            display: none;
        }
        
        /* Modern Navigation Cards */
        [data-testid="stSidebar"] .stRadio > div {
            gap: 0.75rem;
        }
        
        [data-testid="stSidebar"] .stRadio > div > label {
            background: linear-gradient(135deg, #334155 0%, #1e293b 100%);
            border: 2px solid #334155;
            border-radius: 12px;
            padding: 1rem 1.25rem;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
            color: #cbd5e1;
            font-weight: 500;
            display: flex;
            align-items: center;
        }
        
        [data-testid="stSidebar"] .stRadio > div > label:hover {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border-color: #3b82f6;
            transform: translateX(8px) scale(1.02);
            box-shadow: 0 10px 20px -5px rgba(59, 130, 246, 0.4);
            color: #ffffff;
        }
        
        [data-testid="stSidebar"] .stRadio > div > label[data-checked="true"] {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border-color: #60a5fa;
            color: #ffffff;
            box-shadow: 0 10px 20px -5px rgba(59, 130, 246, 0.5);
            transform: translateX(8px);
        }
        
        /* Hide radio circles */
        [data-testid="stSidebar"] .stRadio input[type="radio"] {
            display: none;
        }
        
        /* Modern Buttons */
        .stButton > button {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border: none;
            border-radius: 10px;
            padding: 0.75rem 2rem;
            font-weight: 600;
            color: white;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
        
        .stButton > button:hover {
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(59, 130, 246, 0.5);
        }
        
        .stButton > button:active {
            transform: translateY(0px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
        
        /* Modern File Uploader */
        [data-testid="stFileUploader"] {
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            border: 2px dashed #cbd5e1;
            border-radius: 12px;
            padding: 2rem;
            transition: all 0.3s ease;
        }
        
        [data-testid="stFileUploader"]:hover {
            border-color: #3b82f6;
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
        }
        
        /* Modern Select Boxes */
        .stSelectbox > div > div {
            background: white;
            border: 2px solid #e2e8f0;
            border-radius: 10px;
            transition: all 0.3s ease;
        }
        
        .stSelectbox > div > div:hover {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        /* Modern Text Areas */
        .stTextArea textarea {
            border: 2px solid #e2e8f0;
            border-radius: 10px;
            transition: all 0.3s ease;
        }
        
        .stTextArea textarea:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        /* Sidebar Divider */
        [data-testid="stSidebar"] hr {
            border: none;
            height: 1px;
            background: linear-gradient(90deg, transparent, #334155, transparent);
            margin: 1.5rem 0;
        }
        
        /* Expander Styling */
        [data-testid="stSidebar"] .streamlit-expanderHeader {
            background: rgba(51, 65, 85, 0.5);
            border-radius: 8px;
            border: 1px solid #334155;
            color: #cbd5e1;
            font-weight: 500;
            transition: all 0.3s ease;
        }
        
        [data-testid="stSidebar"] .streamlit-expanderHeader:hover {
            background: rgba(59, 130, 246, 0.2);
            border-color: #3b82f6;
        }
        
        /* Success/Warning/Error Messages */
        .stAlert {
            border-radius: 10px;
            border: none;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        /* Modern Metrics */
        [data-testid="stMetricValue"] {
            font-size: 2rem;
            font-weight: 700;
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        
        /* Smooth Animations */
        * {
            transition: background-color 0.3s ease, border-color 0.3s ease;
        }
        
        /* Main Header Styling */
        h1, h2, h3 {
            font-weight: 700;
            letter-spacing: -0.025em;
        }
        
        /* Sidebar Logo/Title Area */
        [data-testid="stSidebar"] > div:first-child {
            padding-top: 2rem;
        }
        </style>
    """, unsafe_allow_html=True)


def main():
    # Apply modern styling
    apply_modern_styling()
    
    # Setup page UI
    ui.setup_page()
    
    # Enhanced Modern Sidebar
    with st.sidebar:
        # Logo/Title Section
        st.markdown("""
            <div style='text-align: center; padding: 1rem 0 2rem 0;'>
                <h1 style='color: #60a5fa; font-size: 2rem; margin: 0; text-shadow: 0 2px 10px rgba(96, 165, 250, 0.3);'>
                     Recruitment Agent
                </h1>
                <p style='color: #94a3b8; font-size: 0.875rem; margin-top: 0.5rem;'>
                    Powered by AI Intelligence
                </p>
            </div>
        """, unsafe_allow_html=True)
        
        st.markdown("---")
        
        # Navigation Section
        sections = {
            "📊 Resume Analysis": "Resume Analysis",
            "💬 Resume Q&A": "Resume Q&A",
            "🎤 Interview Questions": "Interview Questions",
            "✨ Resume Improvement": "Resume Improvement",
            "📄 Improved Resume": "Improved Resume"
        }
        
        selected_section = st.radio(
            "Navigation",
            list(sections.keys()),
            label_visibility="collapsed"
        )
        
        st.session_state.current_section = sections[selected_section]
        
        st.markdown("---")
        
        # Status Indicator
        if st.session_state.resume_analyzed:
            st.markdown("""
                <div style='background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                            padding: 0.75rem; border-radius: 8px; text-align: center;
                            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);'>
                    <p style='color: white; margin: 0; font-weight: 600;'>
                        ✓ Resume Analyzed
                    </p>
                </div>
            """, unsafe_allow_html=True)
        else:
            st.markdown("""
                <div style='background: linear-gradient(135deg, #64748b 0%, #475569 100%); 
                            padding: 0.75rem; border-radius: 8px; text-align: center;'>
                    <p style='color: white; margin: 0; font-weight: 600;'>
                        ⏳ No Resume Analyzed
                    </p>
                </div>
            """, unsafe_allow_html=True)
        
        st.markdown("<br>", unsafe_allow_html=True)
        
        # Quick Info Cards
        with st.expander("ℹ️ About"):
            st.markdown("""
            <div style='color: #cbd5e1; font-size: 0.9rem;'>
                <p><strong>AI Recruitment Agent</strong> leverages advanced AI to:</p>
                <ul style='margin-top: 0.5rem;'>
                    <li>Analyze resumes instantly</li>
                    <li>Match candidates to roles</li>
                    <li>Generate interview questions</li>
                    <li>Suggest improvements</li>
                    <li>Create enhanced resumes</li>
                </ul>
            </div>
            """, unsafe_allow_html=True)
        
        with st.expander("❓ Quick Guide"):
            st.markdown("""
            <div style='color: #cbd5e1; font-size: 0.9rem;'>
                <p><strong>Getting Started:</strong></p>
                <ol style='margin-top: 0.5rem;'>
                    <li>Navigate to Resume Analysis</li>
                    <li>Upload a resume (PDF/DOCX)</li>
                    <li>Click Analyze</li>
                    <li>Explore other features</li>
                </ol>
            </div>
            """, unsafe_allow_html=True)

    # Display header
    ui.display_header()

    # Set up the agent
    agent = setup_agent()

    # Display content based on selected section
    if st.session_state.current_section == "Resume Analysis":
        st.markdown("## 📊 Resume Analysis")
        st.markdown("Upload and analyze resumes against job requirements")
        st.markdown("---")
        
        role, custom_jd = ui.role_selection_section(ROLE_REQUIREMENTS)
        uploaded_resume = ui.resume_upload_section()

        col1, col2, col3 = st.columns([1, 1, 1])
        with col2:
            if st.button("🔍 Analyze Resume", type="primary", use_container_width=True):
                if agent and uploaded_resume:
                    analyze_resume(agent, uploaded_resume, role, custom_jd)

        if st.session_state.analysis_result:
            ui.display_analysis_results(st.session_state.analysis_result)

    elif st.session_state.current_section == "Resume Q&A":
        st.markdown("## 💬 Resume Q&A")
        st.markdown("Ask questions about the analyzed resume")
        st.markdown("---")
        
        if st.session_state.resume_analyzed and st.session_state.resume_agent:
            ui.resume_qa_section(
                has_resume=True,
                ask_question_func=lambda q: ask_question(st.session_state.resume_agent, q)
            )
        else:
            st.info("💡 Please upload and analyze a resume first in the 'Resume Analysis' section.")

    elif st.session_state.current_section == "Interview Questions":
        st.markdown("## 🎤 Interview Questions")
        st.markdown("Generate personalized interview questions based on the resume")
        st.markdown("---")
        
        if st.session_state.resume_analyzed and st.session_state.resume_agent:
            ui.interview_questions_section(
                has_resume=True,
                generate_questions_func=lambda types, diff, num: 
                    generate_interview_questions(st.session_state.resume_agent, types, diff, num)
            )
        else:
            st.info("💡 Please upload and analyze a resume first in the 'Resume Analysis' section.")

    elif st.session_state.current_section == "Resume Improvement":
        st.markdown("## ✨ Resume Improvement")
        st.markdown("Get actionable suggestions to enhance the resume")
        st.markdown("---")
        
        if st.session_state.resume_analyzed and st.session_state.resume_agent:
            ui.resume_improvement_section(
                has_resume=True,
                improve_resume_func=lambda areas, role: improve_resume(st.session_state.resume_agent, areas, role)
            )
        else:
            st.info("💡 Please upload and analyze a resume first in the 'Resume Analysis' section.")

    elif st.session_state.current_section == "Improved Resume":
        st.markdown("## 📄 Improved Resume")
        st.markdown("Generate an enhanced version of the resume")
        st.markdown("---")
        
        if st.session_state.resume_analyzed and st.session_state.resume_agent:
            ui.improved_resume_section(
                has_resume=True,
                get_improved_resume_func=lambda role, skills: get_improved_resume(st.session_state.resume_agent, role, skills)
            )
        else:
            st.info("💡 Please upload and analyze a resume first in the 'Resume Analysis' section.")


if __name__ == "__main__":
    main()